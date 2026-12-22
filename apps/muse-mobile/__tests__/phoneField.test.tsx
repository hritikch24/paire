import React from "react";
import renderer, { act } from "react-test-renderer";
import { PhoneField as NativePhoneField } from "../src/components/PhoneField";
import { PhoneField } from "../src/components/PhoneField.web";
import { usePhoneForm } from "../src/hooks/usePhoneForm";
import { PHONE_PURPOSE } from "../src/utils/phone";

jest.mock("tamagui", () => ({
  Text: "Text",
  YStack: "YStack",
  useTheme: () => new Proxy({}, { get: () => ({ val: "#123456" }) })
}));
jest.mock("../src/services/activity", () => ({ noteActivity: jest.fn() }));
jest.mock("../src/config/legal", () => ({ legal: { privacyUrl: "https://example.test/privacy" } }));

function render(props: Partial<React.ComponentProps<typeof PhoneField>> = {}) {
  const onCountryChange = jest.fn();
  const onChangeText = jest.fn();
  let tree!: renderer.ReactTestRenderer;
  act(() => {
    tree = renderer.create(
      <PhoneField country="IN" onCountryChange={onCountryChange} value="" onChangeText={onChangeText} {...props} />
    );
  });
  return { tree, onCountryChange, onChangeText };
}

describe("PhoneField (browser app)", () => {
  it("is one tel input: number pad, autofill hint and a 16px font so phones don't zoom", () => {
    const { tree } = render();
    const input = tree.root.findByProps({ "data-testid": "phone-number" });
    expect(input.type).toBe("input");
    expect(input.props.type).toBe("tel");
    expect(input.props.inputMode).toBe("tel");
    expect(input.props.autoComplete).toBe("tel");
    expect(input.props.style.fontSize).toBe(16);
    expect(tree.root.findByProps({ "data-testid": "phone-country" }).props.style.fontSize).toBe(16);
    act(() => tree.unmount());
  });

  it("defaults the picker to the market country and lists the others", () => {
    const { tree, onCountryChange } = render({ country: "IN" });
    const select = tree.root.findByProps({ "data-testid": "phone-country" });
    expect(select.props.value).toBe("IN");
    const labels = select.findAllByType("option").map((option) => option.props.children);
    expect(labels).toEqual(expect.arrayContaining(["India (+91)", "United States (+1)", "United Kingdom (+44)", "Canada (+1)", "France (+33)", "Australia (+61)"]));
    act(() => select.props.onChange({ target: { value: "GB" } }));
    expect(onCountryChange).toHaveBeenCalledWith("GB");
    act(() => tree.unmount());
  });

  it("states the honest purpose under the field, and shows an impossible-number error above it", () => {
    const { tree } = render({ error: "Enter a 10-digit Indian mobile number, like 98765 43210." });
    expect(PHONE_PURPOSE).toBe(
      "Optional. We'll only use it to help you recover your account and for security alerts. Never shown to other members."
    );
    expect(tree.root.findByProps({ testID: "phone-purpose" }).props.children).toBe(PHONE_PURPOSE);
    expect(tree.root.findByProps({ testID: "phone-error" }).props.children).toContain("10-digit");
    expect(tree.root.findByProps({ "data-testid": "phone-number" }).props["aria-invalid"]).toBe(true);
    act(() => tree.unmount());
  });

  it("carries the consent line with a link to the privacy policy", () => {
    const { tree } = render();
    const consent = tree.root.findByProps({ "data-testid": "phone-consent" });
    expect(consent.findByType("a").props.href).toBe("https://example.test/privacy");
    expect(consent.props.children[0]).toContain("By saving a number you agree that Paire stores it");
    act(() => tree.unmount());
  });

  it("shows no error while the field is fine, and never claims the number is verified", () => {
    const { tree } = render();
    expect(tree.root.findAllByProps({ testID: "phone-error" })).toHaveLength(0);
    expect(JSON.stringify(tree.toJSON())).not.toMatch(/verified|verify|SMS|code we send/i);
    act(() => tree.unmount());
  });

  it("renders nothing in the native apps", () => {
    let tree!: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(<NativePhoneField country="IN" onCountryChange={jest.fn()} value="" onChangeText={jest.fn()} />);
    });
    expect(tree.toJSON()).toBeNull();
    act(() => tree.unmount());
  });
});

describe("usePhoneForm", () => {
  function harness(stored?: string | null) {
    const ref: { current: ReturnType<typeof usePhoneForm> } = { current: undefined as never };
    function Probe() {
      ref.current = usePhoneForm(stored);
      return null;
    }
    let tree!: renderer.ReactTestRenderer;
    act(() => { tree = renderer.create(<Probe />); });
    return { form: ref, tree };
  }

  it("starts empty in India, where empty means skip and is fine", () => {
    const { form, tree } = harness();
    expect(form.current.country).toBe("IN");
    expect(form.current.empty).toBe(true);
    expect(form.current.e164).toBeNull();
    let usable = false;
    act(() => { usable = form.current.check(); });
    expect(usable).toBe(true);
    expect(form.current.error).toBeNull();
    act(() => tree.unmount());
  });

  it("normalises while typing but only calls out an impossible number after check()", () => {
    const { form, tree } = harness();
    act(() => form.current.setText("98765 43"));
    expect(form.current.e164).toBeNull();
    expect(form.current.error).toBeNull(); // not told off halfway through typing
    let usable = true;
    act(() => { usable = form.current.check(); });
    expect(usable).toBe(false);
    expect(form.current.error).toContain("10-digit Indian mobile number");
    act(() => form.current.setText("98765 43210"));
    expect(form.current.error).toBeNull();
    expect(form.current.e164).toBe("+919876543210");
    expect(form.current.countryIso).toBe("IN");
    act(() => tree.unmount());
  });

  it("opens on a stored number for editing, and reset() can clear it", () => {
    const { form, tree } = harness("+447400123456");
    expect(form.current.country).toBe("GB");
    expect(form.current.text).toBe("7400 123456");
    expect(form.current.e164).toBe("+447400123456");
    act(() => form.current.reset(null));
    expect(form.current.country).toBe("IN");
    expect(form.current.empty).toBe(true);
    act(() => tree.unmount());
  });
});
