"use client";

import type React from "react";
import { useState, useRef, useEffect, useCallback } from "react";
import {
  VENDORS,
  DEVICE_TYPES,
  getAreasByDevice,
  getProtocolsByArea,
} from "@/lib/protocol-data";
import { renderTemplate } from "@/lib/template-engine";

type MenuState =
  | "vendor"
  | "device"
  | "area"
  | "protocol"
  | "form"
  | "output"
  | "list_input"
  | "presets";

interface FormState {
  [key: string]: any;
}

interface SavedPreset {
  id: string;
  vendor: string;
  device: string;
  area: string;
  protocol: string;
  values: FormState;
  output: string;
  timestamp: number;
}

const getMenuOptions = (
  state: MenuState,
  vendor?: string,
  device?: string,
  area?: string
) => {
  switch (state) {
    case "vendor":
      return VENDORS;
    case "device":
      return vendor ? DEVICE_TYPES : [];
    case "area":
      return vendor && device ? getAreasByDevice(vendor, device) : [];
    case "protocol":
      return vendor && device && area
        ? getProtocolsByArea(vendor, device, area)
        : [];
    default:
      return [];
  }
};

export default function NetConfigShell() {
  const [lines, setLines] = useState<string[]>([
    "         NetConfig v1.0 - Network Config Wizard           ",
    "  Generate vendor-specific network configurations easily  ",
    "  Developed by Abderrahmen Talbi ",
    "",
    "Select a vendor:",
    "1) Cisco",
    "2) Huawei",
    "",
  ]);

  const [input, setInput] = useState("");
  const [menuState, setMenuState] = useState<MenuState>("vendor");
  const [selectedVendor, setSelectedVendor] = useState<string | null>(null);
  const [selectedDevice, setSelectedDevice] = useState<string | null>(null);
  const [selectedArea, setSelectedArea] = useState<string | null>(null);
  const [selectedProtocol, setSelectedProtocol] = useState<any | null>(null);
  const [formState, setFormState] = useState<FormState>({});
  const [currentFieldIndex, setCurrentFieldIndex] = useState(0);
  const [generatedOutput, setGeneratedOutput] = useState("");
  const [path, setPath] = useState<string[]>([]);
  const [savedPresets, setSavedPresets] = useState<SavedPreset[]>([]);
  const [listValues, setListValues] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem("netconfig-presets");
    if (saved) setSavedPresets(JSON.parse(saved));
  }, []);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight);
  }, [lines]);

  const addLine = useCallback(
    (text: string) => setLines((prev) => [...prev, text]),
    []
  );

  const showFormField = useCallback(
    (field: any, index: number) => {
      if (!selectedProtocol?.formFields) return;

      const fieldDescription =
        field.description || field.placeholder || "Enter value";
      const fieldLabel =
        field.type === "list"
          ? `[${index + 1}/${selectedProtocol.formFields.length}] ${
              field.label
            }`
          : `[${index + 1}/${selectedProtocol.formFields.length}] ${
              field.label
            }${
              field.required
                ? " (required)"
                : " (optional - press Enter to skip)"
            }`;

      addLine(fieldLabel);
      addLine(`  Details: ${fieldDescription}`);

      if (field.options) {
        field.options.forEach((opt: string, i: number) =>
          addLine(`  ${i + 1}) ${opt}`)
        );
      }

      if (field.placeholder) addLine(`  Example: ${field.placeholder}`);
      if (field.type === "list")
        addLine(
          `  Enter values one at a time. Press Enter with empty input to finish:`
        );
      addLine("");
    },
    [selectedProtocol, addLine]
  );

  const formatPath = () =>
    path.length === 0 ? "" : path.map((p) => p.toLowerCase()).join("/");

  const handleMenuSelection = (choice: string) => {
    const num = Number.parseInt(choice.trim());
    const options = getMenuOptions(
      menuState,
      selectedVendor || undefined,
      selectedDevice || undefined,
      selectedArea || undefined
    );

    if (isNaN(num) || num < 1 || num > options.length) {
      addLine(`> ${choice}`);
      addLine("❌ Invalid selection. Please try again.");
      addLine("");
      return;
    }

    addLine(`> ${choice}`);
    const selected = options[num - 1];

    if (menuState === "vendor") {
      setSelectedVendor(selected.id);
      setPath([selected.id]);
      addLine(`✓ Selected: ${selected.name}`);
      addLine("");
      addLine("Select device type:");
      DEVICE_TYPES.forEach((dt, i) => addLine(`${i + 1}) ${dt.name}`));
      addLine("");
      setMenuState("device");
    } else if (menuState === "device") {
      setSelectedDevice(selected.id);
      setPath((p) => [...p, selected.id]);
      addLine(`✓ Selected: ${selected.name}`);
      addLine("");
      const areas = getAreasByDevice(selectedVendor!, selected.id);
      addLine("Select configuration area:");
      areas.forEach((area, i) => addLine(`${i + 1}) ${area.name}`));
      addLine("");
      setMenuState("area");
    } else if (menuState === "area") {
      setSelectedArea(selected.id);
      setPath((p) => [...p, selected.id]);
      addLine(`✓ Selected: ${selected.name}`);
      addLine("");
      const protoList = getProtocolsByArea(
        selectedVendor!,
        selectedDevice!,
        selected.id
      );
      addLine("Select protocol:");
      protoList.forEach((proto, i) => addLine(`${i + 1}) ${proto.name}`));
      addLine("");
      setMenuState("protocol");
    } else if (menuState === "protocol") {
      setSelectedProtocol(selected);
      setPath((p) => [...p, selected.id]);
      addLine(`✓ Selected: ${selected.name}`);
      addLine(`📝 Description: ${selected.description || "N/A"}`);
      addLine("");

      if (selected.formFields?.length) {
        addLine("Enter configuration details:");
        addLine("");
        setCurrentFieldIndex(0);
        setFormState({});
        setMenuState("form");
      } else {
        generateOutput(selected, {});
      }
    }
  };

  useEffect(() => {
    if (menuState === "form" && selectedProtocol) {
      showFormField(selectedProtocol.formFields[0], 0);
    }
  }, [menuState, selectedProtocol, showFormField]);

  const handleFormInput = (choice: string) => {
    if (!selectedProtocol?.formFields) return;
    const field = selectedProtocol.formFields[currentFieldIndex];
    const value = choice.trim();

    if (field.type === "list") {
      if (value === "" && listValues.length > 0) {
        addLine(`> (empty)`);
        setFormState((prev) => ({ ...prev, [field.name]: listValues }));
        const nextIndex = currentFieldIndex + 1;
        if (nextIndex < selectedProtocol.formFields.length) {
          addLine("");
          setCurrentFieldIndex(nextIndex);
          setListValues([]);
          showFormField(selectedProtocol.formFields[nextIndex], nextIndex);
        } else
          generateOutput(selectedProtocol, {
            ...formState,
            [field.name]: listValues,
          });
        return;
      } else if (value === "" && listValues.length === 0 && !field.required) {
        addLine(`> (skipped)`);
        setFormState((prev) => ({ ...prev, [field.name]: [] }));
        const nextIndex = currentFieldIndex + 1;
        if (nextIndex < selectedProtocol.formFields.length) {
          addLine("");
          setCurrentFieldIndex(nextIndex);
          setListValues([]);
          showFormField(selectedProtocol.formFields[nextIndex], nextIndex);
        } else
          generateOutput(selectedProtocol, { ...formState, [field.name]: [] });
        return;
      } else if (value === "") {
        addLine(`> ${choice}`);
        addLine("❌ This field is required. Please enter at least one value.");
        addLine("");
        return;
      }

      addLine(`> ${choice}`);
      setListValues((prev) => [...prev, value]);
      addLine(`✓ Added: ${value}`);
      addLine(
        `  (${listValues.length + 1} items. Press Enter with empty to finish)`
      );
      addLine("");
      return;
    }

    if (!value && field.required) {
      addLine(`> ${choice}`);
      addLine("❌ This field is required. Please enter a value.");
      addLine("");
      return;
    }

    addLine(`> ${choice || "(empty)"}`);

    let processedValue: any = value;
    if (field.type === "number")
      processedValue = value ? Number.parseInt(value) : "";
    else if (field.type === "boolean")
      processedValue = value.toLowerCase() === "y" || value === "1";
    else if (field.options) {
      const optIndex = Number.parseInt(value) - 1;
      if (optIndex >= 0 && optIndex < field.options.length)
        processedValue = field.options[optIndex];
      else processedValue = value;
    }

    setFormState((prev) => ({ ...prev, [field.name]: processedValue }));

    const nextIndex = currentFieldIndex + 1;
    if (nextIndex < selectedProtocol.formFields.length) {
      addLine("");
      setCurrentFieldIndex(nextIndex);
      showFormField(selectedProtocol.formFields[nextIndex], nextIndex);
    } else {
      addLine("");
      generateOutput(selectedProtocol, {
        ...formState,
        [field.name]: processedValue,
      });
    }
  };

  const generateOutput = (protocol: any, values: FormState) => {
    const vendor = selectedVendor || "cisco";
    const template = protocol.template[vendor];
    const output = renderTemplate(template, values);
    setGeneratedOutput(output);
    addLine("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    addLine("Generated Configuration:");
    addLine("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    output.split("\n").forEach((line) => addLine(line));
    addLine("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    addLine("");
    addLine("Options:");
    addLine("  C) Copy to clipboard");
    addLine("  D) Download as .txt");
    addLine("  S) Save as preset");
    addLine("  P) View saved presets");
    addLine("  N) New configuration");
    addLine("  Q) Quit");
    addLine("");
    setMenuState("output");
  };

  const handleOutputCommand = (choice: string) => {
    const cmd = choice.trim().toUpperCase();
    if (cmd === "C") {
      addLine(`> ${choice}`);
      navigator.clipboard.writeText(generatedOutput);
      addLine("✓ Configuration copied to clipboard!");
      addLine("");
    } else if (cmd === "D") {
      addLine(`> ${choice}`);
      const element = document.createElement("a");
      element.setAttribute(
        "href",
        "data:text/plain;charset=utf-8," + encodeURIComponent(generatedOutput)
      );
      element.setAttribute("download", `config-${Date.now()}.txt`);
      element.click();
      addLine("✓ Configuration downloaded!");
      addLine("");
    } else if (cmd === "S") {
      addLine(`> ${choice}`);
      const presetName = `${selectedProtocol.name}-${Date.now()}`;
      const newPreset: SavedPreset = {
        id: presetName,
        vendor: selectedVendor!,
        device: selectedDevice!,
        area: selectedArea!,
        protocol: selectedProtocol.id,
        values: formState,
        output: generatedOutput,
        timestamp: Date.now(),
      };
      const updated = [...savedPresets, newPreset];
      setSavedPresets(updated);
      localStorage.setItem("netconfig-presets", JSON.stringify(updated));
      addLine("✓ Preset saved!");
      addLine("");
    } else if (cmd === "P") {
      addLine(`> ${choice}`);
      if (savedPresets.length === 0) {
        addLine("No saved presets yet.");
        addLine("");
      } else {
        addLine("📋 Saved Presets:");
        addLine("");
        savedPresets.forEach((preset, i) => {
          const date = new Date(preset.timestamp).toLocaleString();
          addLine(`${i + 1}) [${preset.vendor}] ${preset.protocol} - ${date}`);
        });
        addLine("");
        addLine("Enter preset number to view (or press Enter to go back):");
        addLine("");
        setMenuState("presets");
      }
    } else if (cmd === "N") {
      addLine(`> ${choice}`);
      addLine("");
      setMenuState("vendor");
      setSelectedVendor(null);
      setSelectedDevice(null);
      setSelectedArea(null);
      setSelectedProtocol(null);
      setFormState({});
      setCurrentFieldIndex(0);
      setGeneratedOutput("");
      setPath([]);
      setListValues([]);
      addLine("Select a vendor:");
      VENDORS.forEach((v, i) => addLine(`${i + 1}) ${v.name}`));
      addLine("");
    } else if (cmd === "Q") {
      addLine(`> ${choice}`);
      addLine("Thank you for using NetConfigShell. Goodbye!");
      addLine("");
    } else {
      addLine(`> ${choice}`);
      addLine("❌ Invalid command. Please try C, D, S, P, N, or Q.");
      addLine("");
    }
  };

  const handlePresetInput = (choice: string) => {
    const num = Number.parseInt(choice.trim());
    if (choice.trim() === "") {
      addLine(`> ${choice}`);
      addLine("");
      setMenuState("output");
      return;
    }
    if (isNaN(num) || num < 1 || num > savedPresets.length) {
      addLine(`> ${choice}`);
      addLine("❌ Invalid preset number.");
      addLine("");
      return;
    }
    addLine(`> ${choice}`);
    const preset = savedPresets[num - 1];
    addLine("");
    addLine(`Preset: [${preset.vendor}] ${preset.protocol}`);
    addLine(`Saved: ${new Date(preset.timestamp).toLocaleString()}`);
    addLine("");
    addLine("Configuration:");
    addLine("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    preset.output.split("\n").forEach((line) => addLine(line));
    addLine("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    addLine("");
    addLine("Press Enter to go back...");
    addLine("");
  };

  const handleKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      const cmd = input;
      if (
        menuState === "vendor" ||
        menuState === "device" ||
        menuState === "area" ||
        menuState === "protocol"
      )
        handleMenuSelection(cmd);
      else if (menuState === "form") handleFormInput(cmd);
      else if (menuState === "output") handleOutputCommand(cmd);
      else if (menuState === "presets") handlePresetInput(cmd);
      setInput("");
    }
  };

  return (
    <div
      className="bg-terminal-bg text-terminal-text border border-terminal-border rounded-xl p-4 font-mono shadow-lg w-full max-w-full md:max-w-5xl h-[90vh] mx-auto mt-4 mb-4 flex flex-col"
      onClick={() => inputRef.current?.focus()}
    >
      <div className="flex items-center gap-2 mb-4">
        <div className="w-3 h-3 rounded-full bg-red-500"></div>
        <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
        <div className="w-3 h-3 rounded-full bg-green-500"></div>
      </div>

      {path.length > 0 && (
        <div className="text-accent mb-2 text-xs opacity-70 truncate">
          Path: ./{formatPath()}/
        </div>
      )}

      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto space-y-0 text-sm leading-relaxed pr-2 break-words"
      >
        {lines.map((line, i) => (
          <div
            key={i}
            className={
              line.includes("✓")
                ? "text-accent"
                : line.includes("❌")
                ? "text-red-400"
                : ""
            }
          >
            {line.includes("Abderrahmen Talbi") ? (
              <a
                href="https://abderrahmentalbi.online"
                target="_blank"
                rel="noopener noreferrer"
                className="underline text-accent"
              >
                {line}
              </a>
            ) : (
              line
            )}
          </div>
        ))}
      </div>

      {/* Input line */}
      <div className="flex gap-2 mt-4 border-t border-terminal-border pt-2">
        <span className="text-accent">→</span>
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKey}
          className="flex-grow bg-transparent outline-none"
          autoFocus
        />
      </div>
    </div>
  );
}
