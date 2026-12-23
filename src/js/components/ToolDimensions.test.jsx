/** @jest-environment jsdom */
import { createRoot } from "react-dom/client";
import { act } from "react-dom/test-utils";
import StaircaseToolOptionsSection from "./StaircaseToolOptionsSection";
import WallToolOptionsSection from "./WallToolOptionsSection";

test.each([
    ["wall", WallToolOptionsSection, "wallTool", "wallHeight", "setWallHeight"],
    ["staircase", StaircaseToolOptionsSection, "staircaseTool", "staircaseWidth", "setStaircaseWidth"],
])("%s keeps its last valid dimension while the field is blank", (_, Panel, prop, key, setter) => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const root = createRoot(host);
    const tool = { [key]: 3, [setter]: jest.fn() };
    const previous = globalThis.IS_REACT_ACT_ENVIRONMENT;
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    try {
        act(() => root.render(<Panel {...{ [prop]: tool }} isCompactMode={false} />));
        const field = host.querySelector('input[type="number"]');
        const slider = host.querySelector('input[type="range"]');
        const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
        const edit = (value) => act(() => {
            setValue.call(field, value);
            field.dispatchEvent(new Event("input", { bubbles: true }));
        });

        field.focus();
        edit("");
        expect(tool[setter]).not.toHaveBeenCalled();
        expect(field.value).toBe("");
        expect(slider.value).toBe("3");

        act(() => field.blur());
        expect(field.value).toBe("3");

        field.focus();
        edit("");
        edit("12");
        expect(tool[setter]).toHaveBeenCalledTimes(1);
        expect(tool[setter]).toHaveBeenCalledWith(12);
        expect(slider.value).toBe("12");
    } finally {
        act(() => root.unmount());
        host.remove();
        globalThis.IS_REACT_ACT_ENVIRONMENT = previous;
    }
});
