import { TranslationFunction } from "./TranslationFunction";

// Define some test component keys for our translation function
type TestComponentKeys =
    // Simple string keys
    | ["test-component", "simple.key"]
    // Object keys with no params
    | ["test-component", { K: "no.params.key"; R: "Translated No Params" }]
    // Object keys with params
    | [
          "test-component",
          { K: "with.params.key"; R: "Hello {{name}}"; P: { name: string } }
      ]
    // Another component
    | ["other-component", "other.simple.key"]
    | ["other-component", { K: "other.no.params.key"; R: "Other Translated" }]
    | [
          "other-component",
          { K: "other.with.params.key"; R: "Hi {{user}}"; P: { user: string } }
      ]
    // More complex nested keys
    | ["nested-component", { K: "nested.deep.key"; R: "Nested translation" }]
    | [
          "nested-component",
          { K: "nested.param.key"; R: "Value: {{value}}"; P: { value: number } }
      ];

describe("TranslationFunction", () => {
    // Test type definition
    type TestT = TranslationFunction<"test-component", TestComponentKeys>;

    it("should accept simple string keys", () => {
        // This should work - simple string key
        const t: TestT = (() => "") as any;

        // Simple key should return string
        const result: string = t("simple.key");
        expect(typeof result).toBe("string");
    });

    it("should handle object keys with no parameters", () => {
        // Mock implementation to test runtime behavior
        const mockT: TestT = ((key: any) => {
            if (key === "no.params.key") return "Translated No Params";
            return "";
        }) as any;

        // No params key should return the specified return type
        const result: string = mockT("no.params.key");
        expect(result).toBe("Translated No Params");
    });

    it("should handle object keys with parameters", () => {
        // Mock implementation to test runtime behavior
        const mockT: TestT = ((key: any, params?: any) => {
            if (key === "with.params.key") {
                return `Hello ${params.name}`;
            }
            return "";
        }) as any;

        // Param key should require parameters and return the specified return type
        const result: string = mockT("with.params.key", { name: "World" });
        expect(result).toBe("Hello World");
    });

    it("should enforce parameter types", () => {
        const mockT: TestT = (() => "") as any;

        // This should compile - correct params
        mockT("with.params.key", { name: "test" });

        expect(mockT).toBeDefined();
    });

    it("should work with other components", () => {
        type OtherT = TranslationFunction<"other-component", TestComponentKeys>;
        const otherT: OtherT = (() => "") as any;

        // Should work with other component keys
        const simpleResult: string = otherT("other.simple.key");
        const noParamResult: string = otherT("other.no.params.key");
        const paramResult: string = otherT("other.with.params.key", {
            user: "User"
        });

        expect(typeof simpleResult).toBe("string");
        expect(typeof noParamResult).toBe("string");
        expect(typeof paramResult).toBe("string");
    });

    it("should handle complex nested keys", () => {
        type NestedT = TranslationFunction<
            "nested-component",
            TestComponentKeys
        >;
        const nestedT: NestedT = (() => "") as any;

        // Should work with nested component keys
        const deepResult: string = nestedT("nested.deep.key");
        const paramResult: string = nestedT("nested.param.key", { value: 42 });

        expect(typeof deepResult).toBe("string");
        expect(typeof paramResult).toBe("string");
    });

    it("should differentiate between param and non-param keys", () => {
        type TestTWithBoth = TranslationFunction<
            "test-component",
            TestComponentKeys
        >;

        const mockT: TestTWithBoth = ((key: any, params?: any) => {
            switch (key) {
                case "no.params.key":
                    // Should not require params
                    if (params !== undefined) {
                        throw new Error("Expected no params");
                    }
                    return "Translated No Params";
                case "with.params.key":
                    // Should require params
                    if (!params || typeof params.name !== "string") {
                        throw new Error("Expected params with name");
                    }
                    return `Hello ${params.name}`;
                default:
                    return "";
            }
        }) as any;

        // Test no params key (should not require params)
        const noParamResult = mockT("no.params.key");
        expect(noParamResult).toBe("Translated No Params");

        // Test with params key (should require params)
        const paramResult = mockT("with.params.key", { name: "TestUser" });
        expect(paramResult).toBe("Hello TestUser");
    });

    it("should return string for simple string keys", () => {
        type SimpleT = TranslationFunction<
            "test-component",
            ["test-component", "simple.key"] | ["other", "other.key"]
        >;
        const simpleT: SimpleT = (() => "simple result") as any;

        const result = simpleT("simple.key");
        expect(typeof result).toBe("string");
        expect(result).toBe("simple result");
    });
});
