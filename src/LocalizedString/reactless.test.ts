import { createResolveLocalizedString } from "./reactless";
import type { LocalizedString } from "./reactless";

describe("reactless LocalizedString module", () => {
    describe("createResolveLocalizedString", () => {
        it("should be defined", () => {
            expect(createResolveLocalizedString).toBeDefined();
        });

        it("should create a resolver with current and fallback languages", () => {
            const { resolveLocalizedString } = createResolveLocalizedString({
                currentLanguage: "en",
                fallbackLanguage: "en"
            });

            expect(typeof resolveLocalizedString).toBe("function");
        });

        it("should resolve string when provided directly", () => {
            const { resolveLocalizedString } = createResolveLocalizedString({
                currentLanguage: "en",
                fallbackLanguage: "en"
            });

            const result = resolveLocalizedString("Hello world");
            expect(result).toBe("Hello world");
        });

        it("should resolve localized strings based on current language", () => {
            const { resolveLocalizedString } = createResolveLocalizedString({
                currentLanguage: "en",
                fallbackLanguage: "fr"
            });

            const localizedString: LocalizedString<"en" | "fr"> = {
                en: "Hello",
                fr: "Bonjour"
            };

            const result = resolveLocalizedString(localizedString);
            expect(result).toBe("Hello");
        });

        it("should fall back to fallback language when current language not available", () => {
            const { resolveLocalizedString } = createResolveLocalizedString({
                currentLanguage: "es",
                fallbackLanguage: "en"
            });

            const localizedString: LocalizedString<"en" | "es" | "fr"> = {
                en: "Hello",
                fr: "Bonjour" // Spanish is not available, so it should fallback to English
            };

            const result = resolveLocalizedString(localizedString);
            expect(result).toBe("Hello");
        });

        it("should handle string inputs correctly", () => {
            const { resolveLocalizedString } = createResolveLocalizedString({
                currentLanguage: "en",
                fallbackLanguage: "en"
            });

            const result = resolveLocalizedString("Static text");
            expect(result).toBe("Static text");
        });

        it("should handle object with multiple languages", () => {
            const { resolveLocalizedString } = createResolveLocalizedString({
                currentLanguage: "fr",
                fallbackLanguage: "en"
            });

            const localizedString: LocalizedString<"en" | "fr" | "es"> = {
                en: "Hello",
                fr: "Bonjour",
                es: "Hola"
            };

            const result = resolveLocalizedString(localizedString);
            expect(result).toBe("Bonjour");
        });

        it("should use fallback when current language is not available", () => {
            const { resolveLocalizedString } = createResolveLocalizedString({
                currentLanguage: "de",
                fallbackLanguage: "en"
            });

            const localizedString: LocalizedString<"en" | "fr"> = {
                en: "Hello",
                fr: "Bonjour"
            };

            const result = resolveLocalizedString(localizedString);
            expect(result).toBe("Hello"); // Should fallback to English
        });

        it("should pick first available language when neither current nor fallback are available", () => {
            const { resolveLocalizedString } = createResolveLocalizedString({
                currentLanguage: "ja",
                fallbackLanguage: "ko"
            });

            const localizedString: LocalizedString<"en" | "fr" | "ja" | "ko"> =
                {
                    en: "Hello",
                    fr: "Bonjour"
                };

            const result = resolveLocalizedString(localizedString);
            // Should pick the first available language (it'll be either 'en' or 'fr')
            expect(["Hello", "Bonjour"]).toContain(result);
        });

        it("should work with resolveLocalizedStringDetailed when mismatching language labeling is enabled", () => {
            const { resolveLocalizedStringDetailed } =
                createResolveLocalizedString({
                    currentLanguage: "en",
                    fallbackLanguage: "fr",
                    labelWhenMismatchingLanguage: true
                });

            const localizedString: LocalizedString<"en" | "fr"> = {
                fr: "Bonjour"
            };

            const result = resolveLocalizedStringDetailed!(localizedString);
            expect(result.str).toBe("Bonjour");
            expect(result.langAttrValue).toBe("fr");
        });

        it("should throw an error when JSX creation is attempted (ensuring reactless behavior)", () => {
            const { resolveLocalizedString } = createResolveLocalizedString({
                currentLanguage: "en",
                fallbackLanguage: "en",
                labelWhenMismatchingLanguage: true
            });

            // The reactless version should throw when trying to create JSX elements
            expect(() => {
                resolveLocalizedString("Test string");
            }).toThrow("No react");
        });
    });
});
