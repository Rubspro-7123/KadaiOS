# KadaiOS design prompts

## Google Stitch

Design a polished, mobile-first responsive web app called KadaiOS, a voice and chat operations layer for independent Chennai cafes. It sits above existing billing systems. Use warm ivory surfaces, deep ink, forest teal accents, restrained amber warnings, rounded cards, clear typography and generous spacing. Use accessible contrast, visible focus states, large touch targets and Tamil Unicode support. Create these connected screens, with desktop and 390px mobile variants:

1. Home dashboard: prominent SANDBOX / SIMULATION MODE — Test data only; external messages rerouted safely banner, shop switcher, date simulator, revenue/stock/payroll KPI cards, sales trend and urgent reorder cards. Persistent voice/chat entry.
2. Sandbox controls: start blank or load Kora Brew Bar, guided shop/menu/recipe/supplier/staff forms, CSV import preview, simulated date, export and reset confirmation.
3. Voice agent: mic states idle/listening/processing/error, typed input, Tamil/Tanglish/English messages, expandable tool results and readable formulas.
4. Confirmation card: editable recipient, quantity and message, destination preview, cancel and Confirm & Send buttons, status and audit reference.
5. Inventory: stock levels, units, reorder dates, supplier list beside Chennai map with attribution, mobile stacked layout.
6. Payroll: month selector, attendance calendar, present/half-day/absent/paid-leave states, advances and transparent salary breakdown.

Include loading, empty, error and success states. Use believable synthetic cafe data. Avoid billing terminal and checkout layouts. Produce consistent navigation and reusable components.

## v0

Build a responsive Next.js App Router TypeScript interface for KadaiOS using Tailwind, shadcn/ui, Lucide and Recharts. Create reusable components for the sandbox banner, KPI cards, sales chart, voice/chat composer, expandable formula trace, editable confirmation card, inventory list and supplier map placeholder with attribution, attendance calendar and sandbox onboarding wizard. Use warm ivory, forest teal, dark ink and amber. Support 390px phones and wide desktop, keyboard navigation, accessible labels, reduced motion, and loading/empty/error states. Include routes /, /sandbox, /agent, /inventory, /payroll. Use clearly labeled synthetic fixtures and interactive local state for previews. Show Tamil Unicode naturally. Keep external dispatch disabled in the preview. This is an operations layer for existing POS exports, not a billing terminal.
