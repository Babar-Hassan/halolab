// The 20.x build that supplies the contact form's country picker predates bundled types.
declare module "intl-tel-input" {
  interface PhonePicker {
    getNumber(): string;
    setNumber(number: string): void;
    getSelectedCountryData(): { dialCode: string };
    destroy(): void;
  }

  export default function intlTelInput(
    input: HTMLInputElement,
    options: {
      initialCountry: string;
      showSelectedDialCode: boolean;
      useFullscreenPopup: boolean;
      autoPlaceholder: "off" | "polite" | "aggressive";
      strictMode: boolean;
      utilsScript: string;
      i18n: { searchPlaceholder: string };
    }
  ): PhonePicker;
}
