const pages = {
  "4": "Data Center Revenue $ in billions $32.6B $51.3B Q4 FY25 Q4 FY26 Compute $3.0B $11.0B Q4 FY25 Q4 FY26 Networking Sustained strength in Blackwell and Blackwell Ultra Strong adoption of NVLink, Spectrum-X, and InfiniBand",
  "5": "Gross Margin 73.0% 75.0% Q4 FY25 Q4 FY26 GAAP 73.5% 75.2% Q4 FY25 Q4 FY26 Non-GAAP Gross margin year-on-year increase driven by lower inventory provisions. Sequential increase was driven by the continued ramp of Blackwell with an improved mix and cost structure",
  "8": "Summary Cash Flow Items $ in billions $15.5B $34.9B Q4 FY25 Q4 FY26 Free Cash Flow $8.1B $4.1B Q4 FY25 Q4 FY26 Capital Return Investing for growth while returning capital to shareholders Dividends Share Repurchases",
  "11": "Q1 FY27 Outlook \u2013 Non-GAAP Q1 FY27 Revenue $78.0 billion* + / - 2% Gross Margin % 75.0% + / - 50 bps Operating Expenses $7.5 billion Approximately For the full year fiscal 2027, expect non-GAAP tax rates to be between 17.0% and 19.0%, excluding any discrete items and material changes to our tax environment Starting in Q1 FY27, stock-based compensation (SBC) expense will be included in non-GAAP results. SBC is a foundational component of our compensation program to attract and retain world-class talent *Outlook does not assume any Data Center compute revenue from China"
};
export function slideSource(claim) {
  if (!/nvidia/i.test(claim)) return null;
  const topics = [[11,/outlook|guidance|forecast/i],[5,/gross margin/i],[8,/cash flow|capital return|dividends/i],[4,/networking|compute revenue/i]];
  const page = topics.find(([,pattern])=>pattern.test(claim))?.[0];
  if (!page) return null;
  return {title:'NVIDIA Q4 FY26 quarterly presentation · slide '+page,url:'https://s201.q4cdn.com/141608511/files/doc_financials/2026/Q426/NVDA-F4Q26-Quarterly-Presentation.pdf#page='+page,content:pages[page]};
}
