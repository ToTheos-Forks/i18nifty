import { createResolveLocalizedStringFactory } from "./LocalizedString";

describe("LocalizedString", () => {
    // Mock JSX element creation for testing
    const mockCreateJsxElement = jest.fn(
        ({ text, lang }: { text: string; lang?: string }) => ({
            type: "span",
            props: { children: text, lang }
        })
    );

    const factory = createResolveLocalizedStringFactory({
        createJsxElement: mockCreateJsxElement
    });

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe("createResolveLocalizedString", () => {
        describe("with labelWhenMismatchingLanguage = false (default)", () => {
            type TestLanguage = "en" | "fr" | "es" | "de";

            const { resolveLocalizedString } =
                factory.createResolveLocalizedString<TestLanguage>({
                    currentLanguage: "en",
                    fallbackLanguage: "fr"
                });

            it("should return string when input is a string", () => {
                expect(resolveLocalizedString("Hello")).toBe("Hello");
            });

            it("should return current language string when available", () => {
                expect(
                    resolveLocalizedString({
                        en: "Hello",
                        fr: "Bonjour"
                    })
                ).toBe("Hello");
            });

            it("should return fallback language string when current language is not available", () => {
                expect(
                    resolveLocalizedString({
                        es: "Hola",
                        fr: "Bonjour"
                    })
                ).toBe("Bonjour");
            });

            it("should return first available string when neither current nor fallback language is available", () => {
                expect(
                    resolveLocalizedString({
                        es: "Hola",
                        de: "Hallo"
                    })
                ).toBe("Hola");
            });

            it("should handle empty object properly", () => {
                expect(() => resolveLocalizedString({})).toThrow(
                    "Must contain at least one value"
                );
            });
        });

        describe("with labelWhenMismatchingLanguage = true", () => {
            type TestLanguage = "en" | "fr";

            const { resolveLocalizedString, resolveLocalizedStringDetailed } =
                factory.createResolveLocalizedString<TestLanguage>({
                    currentLanguage: "en",
                    fallbackLanguage: "fr",
                    labelWhenMismatchingLanguage: true
                });

            it("should return JSX element when input is a string", () => {
                resolveLocalizedString("Hello");

                expect(mockCreateJsxElement).toHaveBeenCalledWith({
                    text: "Hello",
                    lang: "fr" // fallbackLanguage since we use string with assumption
                });
            });

            it("should return JSX element with lang attribute when current language differs", () => {
                resolveLocalizedString({
                    fr: "Bonjour"
                });

                expect(mockCreateJsxElement).toHaveBeenCalledWith({
                    text: "Bonjour",
                    lang: "fr"
                });
            });

            it("should return JSX element without lang attribute when current language matches", () => {
                resolveLocalizedString({
                    en: "Hello"
                });

                expect(mockCreateJsxElement).toHaveBeenCalledWith({
                    text: "Hello",
                    lang: undefined
                });
            });

            it("should work with resolveLocalizedStringDetailed", () => {
                const result = resolveLocalizedStringDetailed({
                    fr: "Bonjour"
                });

                expect(result).toEqual({
                    str: "Bonjour",
                    langAttrValue: "fr"
                });
            });
        });

        describe('with labelWhenMismatchingLanguage = { ifStringAssumeLanguage: "de" }', () => {
            type TestLanguage = "en" | "fr" | "de";

            const { resolveLocalizedString, resolveLocalizedStringDetailed } =
                factory.createResolveLocalizedString<TestLanguage>({
                    currentLanguage: "en",
                    fallbackLanguage: "fr",
                    labelWhenMismatchingLanguage: {
                        ifStringAssumeLanguage: "de"
                    }
                });

            it("should handle resolving strings with assumed language", () => {
                const detailedResult = resolveLocalizedStringDetailed("Hello");
                const simpleResult = resolveLocalizedString({
                    de: "Guten Tag"
                });

                expect(detailedResult).toEqual({
                    str: "Hello",
                    langAttrValue: "de" // The ifStringAssumeLanguage
                });

                expect(simpleResult).toEqual({
                    type: "span",
                    props: { children: "Guten Tag", lang: "de" }
                });
            });

            it("should use ifStringAssumeLanguage when input is a string and it matches current language", () => {
                type LangDeFr = "de" | "fr";
                const { resolveLocalizedStringDetailed: detailedResolver } =
                    factory.createResolveLocalizedString<LangDeFr>({
                        currentLanguage: "de",
                        fallbackLanguage: "fr",
                        labelWhenMismatchingLanguage: {
                            ifStringAssumeLanguage: "de"
                        }
                    });

                const result = detailedResolver("Hello");

                expect(result).toEqual({
                    str: "Hello",
                    langAttrValue: undefined // Because current language matches assumed language
                });
            });

            it("should use ifStringAssumeLanguage when input is a string and it does not match current language", () => {
                type LangEnFr = "en" | "fr" | "de";
                const { resolveLocalizedStringDetailed: detailedResolver } =
                    factory.createResolveLocalizedString<LangEnFr>({
                        currentLanguage: "en",
                        fallbackLanguage: "fr",
                        labelWhenMismatchingLanguage: {
                            ifStringAssumeLanguage: "de"
                        }
                    });

                const result = detailedResolver("Hello");

                expect(result).toEqual({
                    str: "Hello",
                    langAttrValue: "de" // Because current language doesn't match assumed language
                });
            });
        });

        describe("edge cases", () => {
            it("should work with different language types", () => {
                type LangJaZh = "ja" | "zh";
                const { resolveLocalizedString } =
                    factory.createResolveLocalizedString<LangJaZh>({
                        currentLanguage: "ja",
                        fallbackLanguage: "zh"
                    });

                expect(
                    resolveLocalizedString({
                        ja: "こんにちは",
                        zh: "你好"
                    })
                ).toBe("こんにちは");
            });

            it("should handle complex language codes", () => {
                type LangPtBrEsEs = "pt-BR" | "es-ES";
                const { resolveLocalizedString } =
                    factory.createResolveLocalizedString<LangPtBrEsEs>({
                        currentLanguage: "pt-BR",
                        fallbackLanguage: "es-ES"
                    });

                expect(
                    resolveLocalizedString({
                        "pt-BR": "Olá",
                        "es-ES": "Hola"
                    })
                ).toBe("Olá");
            });
        });
    });

    describe("type safety", () => {
        it("should work with strongly typed languages", () => {
            type AppLanguage = "en" | "fr" | "es";

            const { resolveLocalizedString } =
                factory.createResolveLocalizedString<AppLanguage>({
                    currentLanguage: "en",
                    fallbackLanguage: "fr"
                });

            // This should work with the defined languages
            expect(
                resolveLocalizedString({
                    en: "Hello",
                    fr: "Bonjour",
                    es: "Hola"
                })
            ).toBe("Hello");
        });
    });
});
