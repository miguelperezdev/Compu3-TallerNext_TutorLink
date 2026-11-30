import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const root = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: [
            { find: /^@\//, replacement: `${root}` },
            // `server-only` lanza fuera de React Server; en pruebas se reemplaza por un módulo vacío.
            { find: /^server-only$/, replacement: `${root}test/stubs/server-only.ts` }
        ]
    },
    test: {
        environment: "jsdom",
        setupFiles: ["./test/setup.ts"],
        include: ["**/*.test.{ts,tsx}"],
        exclude: ["node_modules/**", ".next/**", "e2e/**"],
        coverage: {
            provider: "v8",
            reporter: ["text", "html", "lcov", "json-summary"],
            reportsDirectory: "./coverage",
            // Las páginas y el shell (layout/navegación) se validan con Playwright;
            // aquí medimos lógica, componentes y Server Actions.
            include: ["lib/**/*.{ts,tsx}", "components/**/*.{ts,tsx}", "app/**/actions.{ts,tsx}"],
            exclude: ["**/*.test.{ts,tsx}", "**/*.d.ts", "components/layout/**"],
            thresholds: {
                lines: 80,
                functions: 80,
                branches: 80,
                statements: 80
            }
        }
    }
});
