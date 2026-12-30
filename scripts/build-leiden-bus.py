"""Rebuild the small direct-bus timetable. Run locally with Python 3.11 and pyproj.

python scripts/build-leiden-bus.py
Source: Stichting OpenGeo / Qbuzz, https://data.ndovloket.nl/LICENTIE-CC0.TXT.
Only published daytime journeys are included. Delays require a live planner.
"""

from collections import defaultdict
from datetime import date
import gzip
import json
from pathlib import Path
import re
import urllib.request
import xml.etree.ElementTree as ET

from pyproj import Transformer

SOURCE = "https://data.ndovloket.nl/netex/qbuzz/"
OUTPUT = Path(__file__).resolve().parents[1] / "public/routing/leiden-bus.json"
WGS = Transformer.from_crs(28992, 4326, always_xy=True)


def minutes(text):
    if text == "PT0S":
        return 0
    return int(re.fullmatch(r"PT(\d+)M", text)[1])


def ref(element, name):
    return element.find(name).attrib["ref"]


def extract(filename):
    with urllib.request.urlopen(SOURCE + filename, timeout=35) as response:
        doc = ET.fromstring(gzip.decompress(response.read()))
    for node in doc.iter():
        node.tag = node.tag.split("}")[-1]

    def index(tag):
        return {node.attrib["id"]: node for node in doc.iter(tag)}

    start = date.fromisoformat(doc.findtext(".//CompositeFrame/ValidBetween/FromDate")[:10])
    end = date.fromisoformat(doc.findtext(".//CompositeFrame/ValidBetween/ToDate")[:10])
    calendar = {}
    for key, availability in index("AvailabilityCondition").items():
        offset = (date.fromisoformat(availability.findtext("FromDate")[:10]) - start).days
        days = availability.findtext("ValidDayBits")
        assert availability.findtext("IsAvailable") == "true"
        calendar[key] = "0" * max(0, offset) + days[max(0, -offset):]

    stops = {}
    for key, stop in index("ScheduledStopPoint").items():
        lon, lat = WGS.transform(*map(float, stop.findtext("Location/pos").split()))
        if 52.135 < lat < 52.184 and 4.437 < lon < 4.525:
            stops[key] = [stop.findtext("Name").removeprefix("Leiden, "), round(lat, 6), round(lon, 6)]
    stop_indexes = {key: i for i, key in enumerate(stops)}
    lines, routes = index("Line"), index("Route")
    displays = {key: display.findtext("FrontText") for key, display in index("DestinationDisplay").items()}
    patterns = {}
    for key, pattern in index("ServiceJourneyPattern").items():
        route = lines[ref(routes[ref(pattern, "RouteRef")], "LineRef")]
        line = route.findtext("PublicCode")
        code = route.findtext("privateCodes/PrivateCode[@type='LinePlanningNumber']")
        destination = displays[ref(pattern, "DestinationDisplayRef")]
        points = []
        for point in pattern.find("pointsInSequence"):
            stop = ref(point, "ScheduledStopPointRef" if point.tag == "StopPointInJourneyPattern" else "TimingPointRef")
            if point.find("DestinationDisplayRef") is not None:
                destination = displays[ref(point, "DestinationDisplayRef")]
            board = destination if point.findtext("ForBoarding") != "false" else ""
            alight = point.findtext("ForAlighting") != "false"
            points.append((stop, board, alight))
        if sum(stop in stops for stop, _, _ in points) > 1:
            patterns[key] = (line, code, points)

    timings = index("TimeDemandType")
    groups = defaultdict(list)
    for journey in doc.iter("ServiceJourney"):
        pattern = ref(journey, "ServiceJourneyPatternRef")
        if pattern not in patterns or journey.findtext("Print") == "false" or journey.find("DepartureDayOffset") is not None:
            continue
        line, code, points = patterns[pattern]
        number = int(journey.findtext("privateCodes/PrivateCode[@type='JourneyNumber']"))
        hour, minute, seconds = map(int, journey.findtext("DepartureTime").split(":"))
        assert seconds == 0
        day_bits = calendar[ref(journey, "validityConditions/AvailabilityConditionRef")]
        timing = timings[ref(journey, "TimeDemandTypeRef")]
        runs = [minutes(run.findtext("RunTime")) for run in timing.iter("JourneyRunTime")]
        waits = {ref(wait, "ScheduledStopPointRef"): minutes(wait.findtext("WaitTime"))
                 for wait in timing.iter("JourneyWaitTime")}
        assert len(runs) == len(points) - 1
        calls = []
        elapsed = 0
        for i, (stop, board, alight) in enumerate(points):
            arrival = elapsed
            elapsed += waits.get(stop, 0)
            # OVapi's Qbuzz stop_sequence is one-based and includes timing points
            # before and between passenger stops, including those outside Leiden.
            if stop in stops:
                calls.append((stop_indexes[stop], arrival if alight else -1, elapsed, board, i + 1))
            if i < len(runs):
                elapsed += runs[i]
        groups[(line, code, tuple(calls))].append((60 * hour + minute, number, day_bits))

    print(filename, len(stops), "stops,", len(groups), "patterns")
    days = sorted(set(calendar.values()))
    routes = [[line, code, calls, [[t, n, days.index(bits)] for t, n, bits in sorted(times)]]
              for (line, code, calls), times in groups.items()]
    return dict(start=str(start), until=str(end), source=filename, stops=list(stops.values()),
                days=days, routes=routes)


def build():
    with urllib.request.urlopen(SOURCE, timeout=20) as response:
        files = re.findall(r'NeTEx_QBUZZ_ZHN_(\d{8})_(\d{8})\.xml\.gz', response.read().decode())
    # Newer publications override older schedules, even if the validity periods overlap.
    latest = {start: published for published, start in sorted(files)}
    frames = [extract(f"NeTEx_QBUZZ_ZHN_{latest[start]}_{start}.xml.gz") for start in sorted(latest)]
    assert any(frame["start"] <= date.today().isoformat() < frame["until"] for frame in frames)
    assert all(frame["routes"] and any("Naturalis" in stop[0] for stop in frame["stops"]) for frame in frames)
    OUTPUT.write_text(json.dumps(frames, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")


if __name__ == "__main__":
    build()
