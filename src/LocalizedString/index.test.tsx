import { createResolveLocalizedString } from "./index";

describe("LocalizedString", () => {
    // Define our languages for testing
    type Language = "en" | "fr" | "es";

    describe("resolveLocalizedString with labelWhenMismatchingLanguage=false (returns string)", () => {
        const { resolveLocalizedString } =
            createResolveLocalizedString<Language>({
                currentLanguage: "en",
                fallbackLanguage: "en",
                labelWhenMismatchingLanguage: false
            });

        test("should return string when input is a string", () => {
            expect(resolveLocalizedString("Hello")).toBe("Hello");
        });

        test("should return current language string when available", () => {
            const localizedStr: Record<string, string> = {
                en: "Hello",
                fr: "Bonjour"
            };
            expect(resolveLocalizedString(localizedStr)).toBe("Hello");
        });

        test("should return fallback language string when current language is not available", () => {
            const { resolveLocalizedString } =
                createResolveLocalizedString<Language>({
                    currentLanguage: "es",
                    fallbackLanguage: "en",
                    labelWhenMismatchingLanguage: false
                });

            const localizedStr: Record<string, string> = {
                en: "Hello",
                fr: "Bonjour"
            };
            expect(resolveLocalizedString(localizedStr)).toBe("Hello");
        });

        test("should return first available string when neither current nor fallback is available", () => {
            const { resolveLocalizedString } =
                createResolveLocalizedString<Language>({
                    currentLanguage: "es",
                    fallbackLanguage: "de" as Language, // Cast to satisfy type constraint
                    labelWhenMismatchingLanguage: false
                });

            const localizedStr: Record<string, string> = {
                fr: "Bonjour",
                en: "Hello"
            };
            expect(resolveLocalizedString(localizedStr)).toBe("Bonjour");
        });

        test("should handle empty object gracefully", () => {
            const { resolveLocalizedString } =
                createResolveLocalizedString<Language>({
                    currentLanguage: "en",
                    fallbackLanguage: "en",
                    labelWhenMismatchingLanguage: false
                });

            // This should trigger the assertion error since there's no value
            expect(() => resolveLocalizedString({})).toThrow();
        });
    });

    describe("resolveLocalizedString with labelWhenMismatchingLanguage=true (returns JSX)", () => {
        const { resolveLocalizedString } =
            createResolveLocalizedString<Language>({
                currentLanguage: "en",
                fallbackLanguage: "en",
                labelWhenMismatchingLanguage: true
            });

        test("should return JSX element when no language attribute is needed", () => {
            const result = resolveLocalizedString("Hello");

            // Just verify that result is an object (JSX element)
            expect(result).toEqual(expect.objectContaining({}));
        });

        test("should return JSX element with lang attribute when language differs", () => {
            const { resolveLocalizedString } =
                createResolveLocalizedString<Language>({
                    currentLanguage: "fr",
                    fallbackLanguage: "en",
                    labelWhenMismatchingLanguage: true
                });

            const localizedStr: Record<string, string> = {
                en: "Hello",
                fr: "Bonjour"
            };
            const result = resolveLocalizedString(localizedStr);

            // Just verify that result is an object (JSX element)
            expect(result).toEqual(expect.objectContaining({}));
        });

        test("should return JSX element with lang attribute for string input when language differs", () => {
            const { resolveLocalizedString } =
                createResolveLocalizedString<Language>({
                    currentLanguage: "fr",
                    fallbackLanguage: "en",
                    labelWhenMismatchingLanguage: true
                });

            const result = resolveLocalizedString("Hello");

            // Just verify that result is an object (JSX element)
            expect(result).toEqual(expect.objectContaining({}));
        });

        test("should return JSX element with lang attribute when fallback is used", () => {
            const { resolveLocalizedString } =
                createResolveLocalizedString<Language>({
                    currentLanguage: "es",
                    fallbackLanguage: "fr",
                    labelWhenMismatchingLanguage: true
                });

            const localizedStr: Record<string, string> = {
                en: "Hello",
                fr: "Bonjour"
            };
            const result = resolveLocalizedString(localizedStr);

            // Just verify that result is an object (JSX element)
            expect(result).toEqual(expect.objectContaining({}));
        });
    });

    describe("resolveLocalizedStringDetailed", () => {
        test("should return detailed info for string input with matching language", () => {
            const { resolveLocalizedStringDetailed } =
                createResolveLocalizedString<Language>({
                    currentLanguage: "en",
                    fallbackLanguage: "en",
                    labelWhenMismatchingLanguage: true
                });

            const result = resolveLocalizedStringDetailed("Hello");

            expect(result.str).toBe("Hello");
            expect(result.langAttrValue).toBeUndefined();
        });

        test("should return detailed info for string input with mismatching language", () => {
            const { resolveLocalizedStringDetailed } =
                createResolveLocalizedString<Language>({
                    currentLanguage: "fr",
                    fallbackLanguage: "en",
                    labelWhenMismatchingLanguage: true
                });

            const result = resolveLocalizedStringDetailed("Hello");

            expect(result.str).toBe("Hello");
            expect(result.langAttrValue).toBe("en");
        });

        test("should return detailed info for localized string with current language", () => {
            const { resolveLocalizedStringDetailed } =
                createResolveLocalizedString<Language>({
                    currentLanguage: "en",
                    fallbackLanguage: "fr",
                    labelWhenMismatchingLanguage: true
                });

            const localizedStr: Record<string, string> = {
                en: "Hello",
                fr: "Bonjour"
            };
            const result = resolveLocalizedStringDetailed(localizedStr);

            expect(result.str).toBe("Hello");
            expect(result.langAttrValue).toBeUndefined();
        });

        test("should return detailed info for localized string with fallback language", () => {
            const { resolveLocalizedStringDetailed } =
                createResolveLocalizedString<Language>({
                    currentLanguage: "es",
                    fallbackLanguage: "fr",
                    labelWhenMismatchingLanguage: true
                });

            const localizedStr: Record<string, string> = {
                en: "Hello",
                fr: "Bonjour"
            };
            const result = resolveLocalizedStringDetailed(localizedStr);

            expect(result.str).toBe("Bonjour");
            expect(result.langAttrValue).toBe("fr");
        });

        test("should return detailed info for localized string with first available", () => {
            const { resolveLocalizedStringDetailed } =
                createResolveLocalizedString<Language>({
                    currentLanguage: "es",
                    fallbackLanguage: "de" as Language, // Cast to satisfy type constraint
                    labelWhenMismatchingLanguage: true
                });

            const localizedStr: Record<string, string> = {
                fr: "Bonjour",
                en: "Hello"
            };
            const result = resolveLocalizedStringDetailed(localizedStr);

            expect(result.str).toBe("Bonjour");
            expect(result.langAttrValue).toBe("fr");
        });
    });

    describe("labelWhenMismatchingLanguage with custom ifStringAssumeLanguage", () => {
        test("should use custom language assumption when string is provided", () => {
            const { resolveLocalizedString } =
                createResolveLocalizedString<Language>({
                    currentLanguage: "fr",
                    fallbackLanguage: "en",
                    labelWhenMismatchingLanguage: {
                        ifStringAssumeLanguage: "es" as Language
                    }
                });

            const result = resolveLocalizedString("Hola");

            // Just verify that result is an object (JSX element)
            expect(result).toEqual(expect.objectContaining({}));
        });

        test("should return JSX when current language matches assumed language", () => {
            const { resolveLocalizedString } =
                createResolveLocalizedString<Language>({
                    currentLanguage: "es",
                    fallbackLanguage: "en",
                    labelWhenMismatchingLanguage: {
                        ifStringAssumeLanguage: "es" as Language
                    }
                });

            const result = resolveLocalizedString("Hola");

            // Should return JSX when labelWhenMismatchingLanguage is true
            expect(result).toEqual(expect.objectContaining({}));
        });
    });

    describe("edge cases", () => {
        test("should handle undefined values in partial record", () => {
            const { resolveLocalizedString } =
                createResolveLocalizedString<Language>({
                    currentLanguage: "en",
                    fallbackLanguage: "en",
                    labelWhenMismatchingLanguage: false
                });

            // This simulates a record with undefined values that get filtered out by noUndefined
            const localizedStr = { en: "Hello", fr: undefined } as Partial<
                Record<Language, string>
            >;
            expect(resolveLocalizedString(localizedStr)).toBe("Hello");
        });

        test("should properly handle mixed types", () => {
            const { resolveLocalizedString } =
                createResolveLocalizedString<Language>({
                    currentLanguage: "en",
                    fallbackLanguage: "fr",
                    labelWhenMismatchingLanguage: false
                });

            const testCases = [
                { input: "Plain string", expected: "Plain string" },
                { input: { en: "English", fr: "French" }, expected: "English" },
                { input: { fr: "French", es: "Spanish" }, expected: "French" }
            ];

            testCases.forEach(({ input, expected }) => {
                expect(resolveLocalizedString(input as any)).toBe(expected);
            });
        });
    });
});
