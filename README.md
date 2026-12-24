# PrintCost

A lightweight 3D printing cost and pricing calculator designed for small 3D printing businesses and independent makers.

PrintCost helps operators estimate production costs, calculate suggested selling prices, monitor estimated profit, and generate customer-friendly quotations.

## Features

- **Operator View**
  - Production cost breakdown
  - Suggested selling price
  - Estimated profit and actual profit margin
  - Adjustable business rates and pricing settings
  - Download an **operator copy** of each quotation (PNG) with the full cost breakdown, print time, gross profit, and margin, for your own records

- **Customer View**
  - Simplified quotation with quantity and price per item
  - Displays printing, color options, and customization
  - Amounts shown in whole pesos (no cents)
  - Keeps internal production costs and profit margins private

- **Customizable Pricing**
  - Filament and material costs
  - Electricity and machine operating rates
  - Maintenance and labor costs
  - Preparation and finishing costs
  - Packaging and additional expenses
  - Print categories with suggested profit margins, plus a manual target margin and a minimum price per item
  - Color fees (charged per item) and customization fees (charged once per order), including original 3D modeling tiers and an adjustment field for extra design work

- **Quotation Tools**
  - Copy quotation details
  - Export quotations as PNG images (customer copy and operator copy)
  - Customer-facing quotation disclaimer

- **Other Features**
  - Dark and light themes with a slider toggle
  - Business settings and theme are remembered between visits
  - Responsive desktop and mobile layouts
  - Reset individual jobs without resetting business settings

## Transparency

PrintCost is a pricing assistance tool. It does not guarantee that a calculated price will cover every possible expense or reflect the exact final cost of a project.

A few things worth knowing:

- Calculations depend on the values and rates entered by the operator.
- Estimated costs and profits are only as accurate as the supplied information.
- The price per item is rounded up to the nearest whole peso, and the order total is built from it.
- Filament grams and print time are entered as your slicer shows them for the whole print (all items) and are divided by the quantity automatically.
- The minimum price per item applies even to bulk orders. When it applies, the operator view also shows the price calculated from your costs.
- Color fees apply to each item. Customization fees are charged once per order.
- The operator view shows amounts with cents. The customer view and customer quotation show whole pesos.
- The operator view provides internal production and pricing information, including the operator copy PNG. Do not send the operator copy to customers.
- The customer view intentionally hides internal costs and profit margins while presenting the relevant quotation charges.
- Quotations are not official receipts or proof of payment. Final quotations should be reviewed and confirmed before production.
- Also this project is mostly AI coded (90%), even this README :P. Can't blame me, man, it's very useful for bringing your ideas to life and getting small projects done. The code is still subject to review, testing, and improvements.

PrintCost does not automatically determine the actual market value of a printed item. Operators remain responsible for reviewing their prices and business expenses.

## Getting Started

1. Download or clone this repository.
2. Keep the following files together in the same folder:
   - `index.html`
   - `style.css`
   - `script.js`
3. Optional: add your own `favicon.ico` (or change the icon tag in `index.html` to match your file).
4. Open `index.html` in a modern web browser.
5. Configure your business settings before calculating a job.

No installation or build process is required.

## Technologies Used

- HTML5
- CSS3
- Vanilla JavaScript
- Canvas API for quotation image export
- Local Storage for saving business settings and the theme preference (stored in your browser on your device only)

## Attribution and License

PrintCost is released under the **MIT License**.

You are free to use, copy, modify, and redistribute this project, including for commercial purposes, provided that the original copyright notice and license are retained in copies or substantial portions of the software.

### Attribution Request

If you modify PrintCost and publish or redistribute your own version, please retain credit to the original creator. I thought hard for this too :P.

A suggested attribution:

> Originally created by Orion John 
> Based on PrintCost: https://github.com/zagreus86/print-cost

You may add your own name or credits for your modifications, but please do not remove or misrepresent the original creator's contribution.

See [LICENSE](LICENSE) for the complete license terms.
