import { getLanguageBestApprox } from "./getLanguageBestApprox";

describe("getLanguageBestApprox", () => {
    describe("exact match", () => {
        it("should return exact match when language exists (case insensitive)", () => {
            const languages = ["en", "fr", "de"] as const;

            expect(
                getLanguageBestApprox({ languages, languageLike: "EN" })
            ).toBe("en");
            expect(
                getLanguageBestApprox({ languages, languageLike: "Fr" })
            ).toBe("fr");
            expect(
                getLanguageBestApprox({ languages, languageLike: "DE" })
            ).toBe("de");
            expect(
                getLanguageBestApprox({ languages, languageLike: "en" })
            ).toBe("en");
        });

        it("should return undefined when no exact match", () => {
            const languages = ["en", "fr", "de"] as const;

            expect(
                getLanguageBestApprox({ languages, languageLike: "es" })
            ).toBeUndefined();
            expect(
                getLanguageBestApprox({ languages, languageLike: "it" })
            ).toBeUndefined();
        });
    });

    describe("partial match with ISO 2 language code", () => {
        it("should return partial match when no exact match but contains ISO 2 prefix", () => {
            const languages = ["en-US", "fr-FR", "de-DE"] as const;

            expect(
                getLanguageBestApprox({ languages, languageLike: "en" })
            ).toBe("en-US");
            expect(
                getLanguageBestApprox({ languages, languageLike: "FR" })
            ).toBe("fr-FR");
            expect(
                getLanguageBestApprox({ languages, languageLike: "de" })
            ).toBe("de-DE");
        });

        it("should handle hyphenated languageLike and extract first part", () => {
            const languages = ["en", "fr", "de"] as const;

            expect(
                getLanguageBestApprox({ languages, languageLike: "en-US" })
            ).toBe("en");
            expect(
                getLanguageBestApprox({ languages, languageLike: "fr-FR" })
            ).toBe("fr");
            expect(
                getLanguageBestApprox({ languages, languageLike: "de-DE" })
            ).toBe("de");
        });

        it("should return undefined when no partial match", () => {
            const languages = ["en-US", "fr-FR", "de-DE"] as const;

            expect(
                getLanguageBestApprox({ languages, languageLike: "es" })
            ).toBeUndefined();
            expect(
                getLanguageBestApprox({ languages, languageLike: "it-IT" })
            ).toBeUndefined();
        });
    });

    describe("priority of matches", () => {
        it("should prioritize exact match over partial match", () => {
            const languages = ["en-US", "en"] as const;

            // When looking for 'en', should return 'en' (exact match) instead of 'en-US' (partial match)
            expect(
                getLanguageBestApprox({ languages, languageLike: "en" })
            ).toBe("en");

            // When looking for 'en-US', should return 'en-US' (exact match)
            expect(
                getLanguageBestApprox({ languages, languageLike: "en-US" })
            ).toBe("en-US");
        });
    });

    describe("edge cases", () => {
        it("should handle empty languages array", () => {
            const languages: readonly string[] = [];

            expect(
                getLanguageBestApprox({ languages, languageLike: "en" })
            ).toBeUndefined();
        });

        it("should handle empty languageLike string", () => {
            const languages = ["en", "fr", ""] as const;

            expect(getLanguageBestApprox({ languages, languageLike: "" })).toBe(
                ""
            );
            expect(
                getLanguageBestApprox({ languages, languageLike: "en" })
            ).toBe("en");
        });

        it("should handle special characters and numbers", () => {
            const languages = ["en123", "fr-456", "de_test"] as const;

            expect(
                getLanguageBestApprox({ languages, languageLike: "EN123" })
            ).toBe("en123");
            expect(
                getLanguageBestApprox({ languages, languageLike: "fr" })
            ).toBe("fr-456");
            expect(
                getLanguageBestApprox({ languages, languageLike: "DE" })
            ).toBe("de_test"); // de_test contains 'de'
            expect(
                getLanguageBestApprox({ languages, languageLike: "De_TeSt" })
            ).toBe("de_test");
        });

        it("should work with various language tag formats", () => {
            const languages = ["zh-CN", "pt-BR", "ja-JP", "es-ES"] as const;

            expect(
                getLanguageBestApprox({ languages, languageLike: "zh" })
            ).toBe("zh-CN");
            expect(
                getLanguageBestApprox({ languages, languageLike: "pt" })
            ).toBe("pt-BR");
            expect(
                getLanguageBestApprox({ languages, languageLike: "ja-jp" })
            ).toBe("ja-JP");
            expect(
                getLanguageBestApprox({ languages, languageLike: "ES" })
            ).toBe("es-ES");
        });

        it("should split hyphenated languageLike and use first part for partial matching", () => {
            const languages = ["en", "fr", "de"] as const;

            // When languageLike is hyphenated, it takes the first part before the hyphen ('en' from 'en-US')
            expect(
                getLanguageBestApprox({ languages, languageLike: "en-US" })
            ).toBe("en");
            expect(
                getLanguageBestApprox({ languages, languageLike: "fr-FR" })
            ).toBe("fr");
            expect(
                getLanguageBestApprox({ languages, languageLike: "de-DE-test" })
            ).toBe("de");
        });
    });

    describe("type inference", () => {
        it("should properly infer return type from input languages array", () => {
            const languages = ["javascript", "typescript", "python"] as const;
            const result = getLanguageBestApprox({
                languages,
                languageLike: "TYPESCRIPT"
            });

            // Result should be of type 'javascript' | 'typescript' | 'python' | undefined
            expect(result).toBe("typescript");
        });
    });
});
