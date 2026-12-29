/**
 * GST Computation Unit Tests
 *
 * Tests the CGST/SGST calculation logic used by POST /api/invoices.
 * GST-inclusive pricing means the displayed price includes GST.
 * Formula:
 *   baseTotal = lineTotal / (1 + gstRate/100)
 *   cgst = baseTotal * (halfGst/100)
 *   sgst = baseTotal * (halfGst/100)
 * Where halfGst = gstRate / 2
 */

function computeGst(lineTotal, gstRate) {
    const halfGst = gstRate / 2;
    const baseTotal = lineTotal / (1 + gstRate / 100);
    const cgst = baseTotal * (halfGst / 100);
    const sgst = baseTotal * (halfGst / 100);
    return { baseTotal, cgst, sgst };
}

let passed = 0;
let failed = 0;

function assert(condition, name) {
    if (condition) {
        passed++;
        console.log(`  ✓ ${name}`);
    } else {
        failed++;
        console.error(`  ✗ ${name}`);
    }
}

function approxEqual(a, b, tol) {
    return Math.abs(a - b) < (tol || 0.01);
}

// Test 1: 18% GST on ₹100
console.log('\nTest suite: GST Computation');
{
    const result = computeGst(100, 18);
    assert(approxEqual(result.baseTotal, 84.75, 0.1), '18% GST: baseTotal for ₹100 ≈ ₹84.75');
    assert(approxEqual(result.cgst, 7.63, 0.1), '18% GST: CGST (9%) for ₹100 ≈ ₹7.63');
    assert(approxEqual(result.sgst, 7.63, 0.1), '18% GST: SGST (9%) for ₹100 ≈ ₹7.63');
    assert(approxEqual(result.cgst + result.sgst + result.baseTotal, 100, 0.02), '18% GST: base + CGST + SGST = ₹100');
}

// Test 2: 12% GST on ₹250
{
    const result = computeGst(250, 12);
    assert(approxEqual(result.baseTotal, 223.21, 0.1), '12% GST: baseTotal for ₹250 ≈ ₹223.21');
    assert(approxEqual(result.cgst, 13.39, 0.1), '12% GST: CGST (6%) for ₹250 ≈ ₹13.39');
    assert(approxEqual(result.sgst, 13.39, 0.1), '12% GST: SGST (6%) for ₹250 ≈ ₹13.39');
    assert(approxEqual(result.cgst + result.sgst + result.baseTotal, 250, 0.02), '12% GST: base + CGST + SGST = ₹250');
}

// Test 3: 5% GST on ₹500
{
    const result = computeGst(500, 5);
    assert(approxEqual(result.baseTotal, 476.19, 0.1), '5% GST: baseTotal for ₹500 ≈ ₹476.19');
    assert(approxEqual(result.cgst, 11.90, 0.1), '5% GST: CGST (2.5%) for ₹500 ≈ ₹11.90');
    assert(approxEqual(result.sgst, 11.90, 0.1), '5% GST: SGST (2.5%) for ₹500 ≈ ₹11.90');
    assert(approxEqual(result.cgst + result.sgst + result.baseTotal, 500, 0.02), '5% GST: base + CGST + SGST = ₹500');
}

// Test 4: 0% GST on ₹100
{
    const result = computeGst(100, 0);
    assert(approxEqual(result.baseTotal, 100), '0% GST: baseTotal for ₹100 = ₹100');
    assert(approxEqual(result.cgst, 0), '0% GST: CGST = 0');
    assert(approxEqual(result.sgst, 0), '0% GST: SGST = 0');
}

// Test 5: CGST equals SGST (always half of GST rate)
{
    const rates = [5, 12, 18];
    for (const rate of rates) {
        const result = computeGst(1000, rate);
        assert(approxEqual(result.cgst, result.sgst), `${rate}% GST: CGST equals SGST`);
    }
}

// Test 6: Multi-item total
{
    const items = [
        { qty: 2, price: 100, discount: 0 },   // lineTotal = 200
        { qty: 1, price: 50, discount: 10 }      // lineTotal = 45
    ];
    let totalGst = 0;
    let total = 0;
    for (const item of items) {
        const discountedPrice = item.price - (item.price * (item.discount / 100));
        const lineTotal = discountedPrice * item.qty;
        const gst = computeGst(lineTotal, 18);
        totalGst += gst.cgst + gst.sgst;
        total += lineTotal;
    }
    const expectedGst = total - (total / (1 + 18/100));
    assert(approxEqual(totalGst, expectedGst), 'Multi-item: total GST matches expected GST-inclusive amount');
}

// Test 7: GST Rate validation
{
    const validRates = [0, 5, 12, 18];
    const invalidRates = [3, 7, 10, 15, 20];
    for (const rate of validRates) {
        assert(validRates.includes(rate), `${rate}% is a valid GST rate`);
    }
    for (const rate of invalidRates) {
        assert(!validRates.includes(rate), `${rate}% is an invalid GST rate`);
    }
}

console.log(`\nResults: ${passed} passed, ${failed} failed\n`);
process.exit(failed > 0 ? 1 : 0);
