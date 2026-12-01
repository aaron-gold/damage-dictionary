import { expect, it } from "vitest";
import { drawingSeverity, truckSideSeverity } from "./vehicle-zones";
import type { Defect } from "./fleet-score";
const d: Defect = { id: "a", checkName: "Broken part", partName: "Side Skirt Left", module: "Atlas", location: "left", vehicleType: "Trailer", severity: "high", status: "", imageUrl: null, rect: null, cameraId: "", frame: null };
it("maps trailer skirt only to the trailer aerokit", () => {
 expect(drawingSeverity([d], "trailer", "left-aerokit")).toBe("high");
 expect(drawingSeverity([d], "trailer", "left-trailer")).toBeNull();
 expect(drawingSeverity([d], "truck", "left-aerokit")).toBeNull();
});
it("does not turn a top-labelled mudflap into roof damage", () => {
 expect(drawingSeverity([{...d, vehicleType:"Truck", location:"top", partName:"Right Mud Flap"}], "truck", "roof")).toBeNull();
});
it("maps a truck left fairing finding to the left-view fairing only", () => {
 const f = {...d, vehicleType:"Truck", partName:"Cab Skirt Left"};
 expect(truckSideSeverity([f], "left-front-fairing", 123, 335)).toBe("high");
 expect(truckSideSeverity([f], "left-front-fairing_2", 761, 335)).toBeNull();
 expect(truckSideSeverity([f], "left-cab", 150, 300)).toBeNull();
});
it("lights the cab when a truck side part has no matching shape", () => {
 expect(truckSideSeverity([{...d, vehicleType:"Truck", partName:"Panel"}], "left-cab", 150, 300)).toBe("high");
});

import { assignMarkers as _assign } from "./vehicle-zones";

it("counts each finding once, on the first matching shape", () => {
    const a = { id: "a" } as never, b = { id: "b" } as never;
    const m = _assign(["s1", "s2"], () => [a, b]);
    expect(m.get("s1")?.length).toBe(2);
    expect(m.has("s2")).toBe(false);
  });
