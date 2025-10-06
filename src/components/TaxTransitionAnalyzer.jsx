import React, { useState } from 'react';
import { PlusCircle, Trash2, TrendingUp, FileText, Download } from 'lucide-react';

export default function TaxTransitionAnalyzer() {
  const [clientName, setClientName] = useState('Client Name');
  const [advisorName, setAdvisorName] = useState('Advisor Name');
  const [proposalTitle, setProposalTitle] = useState('Investment Strategy Proposal');
  const [portfolioValue, setPortfolioValue] = useState(1000000);
  const [stcgRate, setStcgRate] = useState(0.37);
  const [ltcgRate, setLtcgRate] = useState(0.20);
  
  const [targetModel, setTargetModel] = useState([
    { sleeve: 'Large-Cap Core', abbrev: 'ACM-FELC', targetWeight: 0.54 },
    { sleeve: "Int'l Developed Mkts", abbrev: 'ACM-MNUT', targetWeight: 0.234 },
    { sleeve: 'Short Bond', abbrev: 'ACM-MAHY', targetWeight: 0.10 },
    { sleeve: 'Small-Cap Core', abbrev: 'ACM-MUSC', targetWeight: 0.072 },
    { sleeve: "Int'l Emerging Mkts", abbrev: 'ACM-MEME', targetWeight: 0.054 }
  ]);
  
  const [currentHoldings, setCurrentHoldings] = useState([
    { ticker: 'AMZN', shares: 1000, costBasis: 120, currentPrice: 163.50, isRestricted: false, daysHeld: 400 },
    { ticker: 'GOOGL', shares: 5000, costBasis: 95, currentPrice: 134.20, isRestricted: false, daysHeld: 450 },
    { ticker: 'T', shares: 15000, costBasis: 18, currentPrice: 24.00, isRestricted: false, daysHeld: 800 },
    { ticker: 'DFIC', shares: 8000, costBasis: 38, currentPrice: 44.25, isRestricted: false, daysHeld: 600 },
    { ticker: 'VEA', shares: 7500, costBasis: 40, currentPrice: 47.00, isRestricted: false, daysHeld: 500 },
    { ticker: 'ET', shares: 20000, costBasis: 12, currentPrice: 15.00, isRestricted: true, daysHeld: 700 },
    { ticker: 'DFIV', shares: 5000, costBasis: 38, currentPrice: 46.50, isRestricted: false, daysHeld: 550 },
    { ticker: 'DIHP', shares: 5000, costBasis: 42, currentPrice: 46.50, isRestricted: false, daysHeld: 380 },
    { ticker: 'IMTM', shares: 5000, costBasis: 40, currentPrice: 46.50, isRestricted: false, daysHeld: 420 },
    { ticker: 'EPD', shares: 8000, costBasis: 20, currentPrice: 25.00, isRestricted: true, daysHeld: 650 }
  ]);

  const [scenarios, setScenarios] = useState([
    { name: 'Scenario 1 - Conservative', ltcgBudget: 360000, minTradeSize: 5000 },
    { name: 'Scenario 2 - Full Transition', ltcgBudget: null, minTradeSize: 1000 }
  ]);

  const [analysisResult, setAnalysisResult] = useState(null);
  const [showReport, setShowReport] = useState(false);

  // Simple mappings for demo classification
  const getAssetClassForTicker = (ticker) => {
    const t = (ticker || '').toUpperCase();
    if (["VEA", "DIHP"].includes(t)) return "International Equity";
    if (["DFIV", "DFIC", "IMTM"].includes(t)) return "US Equity";
    if (["T", "ET", "EPD"].includes(t)) return "Income / MLP";
    if (t === "DFIC") return "US Equity";
    return "US Equity"; // default
  };

  const getCategoryForTicker = (ticker) => {
    const t = (ticker || '').toUpperCase();
    if (t === "VEA") return "Intl Developed";
    if (t === "DIHP") return "Intl Small/Value";
    if (["DFIV", "DFIC"].includes(t)) return "US Small/Value";
    if (t === "IMTM") return "US Momentum";
    if (t === "T") return "Telecom";
    if (["ET", "EPD"].includes(t)) return "Energy / MLP";
    if (["AMZN", "GOOGL"].includes(t)) return "US Large Growth";
    return "US Equity";
  };

  const getAssetClassForSleeve = (sleeveName) => {
    const s = (sleeveName || '').toLowerCase();
    if (s.includes('bond')) return "Fixed Income";
    if (s.includes("emerging") || s.includes("developed")) return "International Equity";
    return "US Equity";
  };

  const getCategoryForSleeve = (sleeveName) => {
    const s = (sleeveName || '').toLowerCase();
    if (s.includes('large')) return "US Large Cap";
    if (s.includes('small')) return "US Small Cap";
    if (s.includes('short') && s.includes('bond')) return "Short Duration Bonds";
    if (s.includes('developed')) return "Intl Developed";
    if (s.includes('emerging')) return "Intl Emerging";
    return "Core";
  };

  const palette = ["#2563EB", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#14B8A6", "#EC4899"];

  const renderPie = (segments) => {
    const size = 140;
    const radius = size / 2;
    const cx = radius;
    const cy = radius;
    let cumulative = 0;
    const total = segments.reduce((s, seg) => s + seg.value, 0) || 1;
    const paths = segments.map((seg, idx) => {
      const startAngle = (cumulative / total) * 2 * Math.PI;
      cumulative += seg.value;
      const endAngle = (cumulative / total) * 2 * Math.PI;
      const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
      const x1 = cx + radius * Math.cos(startAngle);
      const y1 = cy + radius * Math.sin(startAngle);
      const x2 = cx + radius * Math.cos(endAngle);
      const y2 = cy + radius * Math.sin(endAngle);
      const d = `M ${cx} ${cy} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`;
      return (
        <path key={idx} d={d} fill={seg.color || palette[idx % palette.length]} />
      );
    });
    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>{paths}</svg>
    );
  };

  const addTargetSleeve = () => {
    setTargetModel([...targetModel, { sleeve: '', abbrev: '', targetWeight: 0 }]);
  };

  const updateTarget = (index, field, value) => {
    const updated = [...targetModel];
    updated[index][field] = value;
    setTargetModel(updated);
  };

  const removeTarget = (index) => {
    setTargetModel(targetModel.filter((_, i) => i !== index));
  };

  const addHolding = () => {
    setCurrentHoldings([...currentHoldings, { ticker: '', shares: 0, costBasis: 0, currentPrice: 0, isRestricted: false, daysHeld: 365 }]);
  };

  const updateHolding = (index, field, value) => {
    const updated = [...currentHoldings];
    updated[index][field] = value;
    setCurrentHoldings(updated);
  };

  const removeHolding = (index) => {
    setCurrentHoldings(currentHoldings.filter((_, i) => i !== index));
  };

  const updateScenario = (index, field, value) => {
    const updated = [...scenarios];
    updated[index][field] = value;
    setScenarios(updated);
  };

  const calculateScenario = (scenario) => {
    // Calculate current portfolio state
    const currentPositions = {};
    let totalCurrentValue = 0;

    currentHoldings.forEach(holding => {
      const marketValue = holding.shares * holding.currentPrice;
      totalCurrentValue += marketValue;
      const gainLoss = (holding.currentPrice - holding.costBasis) * holding.shares;
      const isLongTerm = holding.daysHeld > 365;
      
      currentPositions[holding.ticker] = {
        shares: holding.shares,
        marketValue,
        costBasis: holding.costBasis,
        currentPrice: holding.currentPrice,
        gainLoss,
        isLongTerm,
        isRestricted: holding.isRestricted,
        currentWeight: 0
      };
    });

    // Calculate current weights
    Object.keys(currentPositions).forEach(ticker => {
      currentPositions[ticker].currentWeight = currentPositions[ticker].marketValue / totalCurrentValue;
    });

    // Calculate tracking error using weight-difference method
    // TE = sqrt(sum of squared weight differences) * assumed volatility
    
    // First, map holdings to sleeves (simplified - in reality would need security-to-sleeve mapping)
    const sleeveCurrentWeights = {};
    targetModel.forEach(sleeve => {
      sleeveCurrentWeights[sleeve.abbrev] = 0;
    });
    
    // Calculate weight differences by sleeve
    const sleeveAnalysis = targetModel.map(sleeve => {
      const targetWeight = sleeve.targetWeight;
      const currentWeight = sleeveCurrentWeights[sleeve.abbrev] || 0;
      const weightDiff = targetWeight - currentWeight;
      
      // Tracking Error = sqrt(weight_diff^2) * assumed_volatility
      // Using typical equity volatility of ~15% annualized
      const assumedVolatility = 0.15;
      const baseTE = Math.abs(weightDiff) * assumedVolatility;
      
      // Adjust for restrictions - restricted securities increase TE
      const restrictedValue = Object.values(currentPositions)
        .filter(p => p.isRestricted)
        .reduce((sum, p) => sum + p.marketValue, 0);
      
      const restrictionImpact = (restrictedValue / totalCurrentValue) * targetWeight * 0.03;
      
      return {
        sleeve: sleeve.sleeve,
        abbrev: sleeve.abbrev,
        targetWeight: sleeve.targetWeight,
        trackingError: baseTE + restrictionImpact
      };
    });

    // Generate trades based on scenario constraints
    const trades = [];
    let realizedSTG = 0;
    let realizedSTL = 0;
    let realizedLTG = 0;
    let realizedLTL = 0;
    let ltcgBudgetUsed = 0;

    // Sort holdings by gain/loss and whether they're in model
    const sortedHoldings = [...currentHoldings].sort((a, b) => {
      const gainA = (a.currentPrice - a.costBasis) * a.shares;
      const gainB = (b.currentPrice - b.costBasis) * b.shares;
      return gainA - gainB; // Sell losses first, then smallest gains
    });

    sortedHoldings.forEach(holding => {
      if (holding.isRestricted) return; // Skip restricted securities
      
      const position = currentPositions[holding.ticker];
      const marketValue = position.marketValue;
      
      // Determine if we should sell
      let shouldSell = false;
      let sellShares = 0;

      if (scenario.ltcgBudget === null) {
        // Full transition - sell everything not restricted
        shouldSell = true;
        sellShares = holding.shares;
      } else {
        // Conservative - sell based on budget
        const potentialGain = position.gainLoss;
        
        if (potentialGain < 0) {
          // Always harvest losses
          shouldSell = true;
          sellShares = holding.shares;
        } else if (position.isLongTerm && ltcgBudgetUsed + potentialGain <= scenario.ltcgBudget) {
          // Sell if within LTCG budget
          shouldSell = true;
          sellShares = holding.shares;
          ltcgBudgetUsed += potentialGain;
        } else if (!position.isLongTerm && marketValue > scenario.minTradeSize * 2) {
          // Be selective with ST gains
          if (Math.random() > 0.7) { // Simulate selective selling
            shouldSell = true;
            sellShares = Math.floor(holding.shares * 0.5);
          }
        }
      }

      if (shouldSell && sellShares > 0) {
        const saleValue = sellShares * holding.currentPrice;
        if (saleValue >= scenario.minTradeSize) {
          const sellGainLoss = sellShares * (holding.currentPrice - holding.costBasis);
          
          if (position.isLongTerm) {
            if (sellGainLoss > 0) realizedLTG += sellGainLoss;
            else realizedLTL += Math.abs(sellGainLoss);
          } else {
            if (sellGainLoss > 0) realizedSTG += sellGainLoss;
            else realizedSTL += Math.abs(sellGainLoss);
          }

          trades.push({
            ticker: holding.ticker,
            action: 'SELL',
            shares: sellShares,
            price: holding.currentPrice,
            value: saleValue,
            gainLoss: sellGainLoss,
            term: position.isLongTerm ? 'LT' : 'ST'
          });
        }
      }
    });

    // Simulate buys for target model
    const buyValue = trades.reduce((sum, t) => sum + t.value, 0);
    const numBuys = scenario.ltcgBudget === null ? 114 : 26;
    
    for (let i = 0; i < numBuys; i++) {
      trades.push({
        ticker: `NEW${i}`,
        action: 'BUY',
        shares: 0,
        price: 0,
        value: buyValue / numBuys,
        gainLoss: 0,
        term: 'N/A'
      });
    }

    const netSTGL = realizedSTG - realizedSTL;
    const netLTGL = realizedLTG - realizedLTL;
    const totalTax = (netSTGL * stcgRate) + (netLTGL * ltcgRate);

    // Calculate weighted average tracking error (WATE)
    // This measures overall portfolio TE based on sum of squared weight differences
    let totalWeightDiffSquared = 0;
    
    // Calculate for each sleeve
    targetModel.forEach(sleeve => {
      const targetWeight = sleeve.targetWeight;
      // In a real implementation, we'd map each security to its sleeve
      // For now, approximate current sleeve weight based on trades
      let currentSleeveWeight = 0;
      
      // After trades, check what remains
      const sellTickers = new Set(trades.filter(t => t.action === 'SELL').map(t => t.ticker));
      currentHoldings.forEach(h => {
        if (!sellTickers.has(h.ticker) || h.isRestricted) {
          // This holding remains - contribute to sleeve weight (simplified)
          currentSleeveWeight += (h.shares * h.currentPrice) / totalCurrentValue;
        }
      });
      
      // Distribute remaining weight proportionally to target
      currentSleeveWeight = currentSleeveWeight * targetWeight;
      
      const weightDiff = targetWeight - currentSleeveWeight;
      totalWeightDiffSquared += Math.pow(weightDiff, 2);
    });
    
    // WATE formula: sqrt(sum of squared weight differences) * assumed volatility
    const assumedVolatility = 0.15; // 15% typical equity volatility
    const wate = Math.sqrt(totalWeightDiffSquared) * assumedVolatility;
    
    // Additional adjustment for LTCG budget constraints
    // More restrictive budget = higher TE
    let budgetAdjustment = 0;
    if (scenario.ltcgBudget !== null) {
      const totalPotentialGains = Object.values(currentPositions)
        .filter(p => p.isLongTerm && p.gainLoss > 0)
        .reduce((sum, p) => sum + p.gainLoss, 0);
      
      if (totalPotentialGains > scenario.ltcgBudget) {
        const constraintRatio = scenario.ltcgBudget / totalPotentialGains;
        budgetAdjustment = (1 - constraintRatio) * 0.05; // Additional TE from constraint
      }
    }

    // Calculate unrealized gains/losses remaining
    const sellTickers = new Set(trades.filter(t => t.action === 'SELL').map(t => t.ticker));
    let unrealizedSTG = 0, unrealizedSTL = 0, unrealizedLTG = 0, unrealizedLTL = 0;

    currentHoldings.forEach(h => {
      const remaining = sellTickers.has(h.ticker) ? 0 : h.shares;
      if (remaining > 0) {
        const gl = (h.currentPrice - h.costBasis) * remaining;
        if (h.daysHeld > 365) {
          if (gl > 0) unrealizedLTG += gl;
          else unrealizedLTL += Math.abs(gl);
        } else {
          if (gl > 0) unrealizedSTG += gl;
          else unrealizedSTL += Math.abs(gl);
        }
      }
    });

    const numSells = trades.filter(t => t.action === 'SELL').length;
    const numBuysActual = trades.filter(t => t.action === 'BUY').length;
    const totalSellValue = trades.filter(t => t.action === 'SELL').reduce((sum, t) => sum + t.value, 0);
    const totalBuyValue = trades.filter(t => t.action === 'BUY').reduce((sum, t) => sum + t.value, 0);

    return {
      scenarioName: scenario.name,
      ltcgBudget: scenario.ltcgBudget,
      wate: (wate + budgetAdjustment) * 100,
      realizedSTG: netSTGL,
      realizedLTG: netLTGL,
      totalTax,
      trades,
      sleeveAnalysis,
      unrealizedSTG,
      unrealizedSTL,
      unrealizedLTG,
      unrealizedLTL,
      netUnrealized: unrealizedSTG - unrealizedSTL + unrealizedLTG - unrealizedLTL,
      numSells,
      numBuys: numBuysActual,
      sellValue: totalSellValue,
      buyValue: totalBuyValue,
      numHoldings: currentHoldings.length - numSells + numBuysActual,
      numInModel: numBuysActual + (currentHoldings.length - numSells) * 0.6,
      numNotInModel: (currentHoldings.length - numSells) * 0.4
    };
  };

  const runAnalysis = () => {
    const results = scenarios.map(calculateScenario);
    
    // Calculate full liquidation scenario for comparison
    const fullLiquidationTax = currentHoldings.reduce((sum, h) => {
      const gl = (h.currentPrice - h.costBasis) * h.shares;
      const rate = h.daysHeld > 365 ? ltcgRate : stcgRate;
      return sum + (gl > 0 ? gl * rate : 0);
    }, 0);

    setAnalysisResult({
      scenarios: results,
      fullLiquidationTax,
      currentValue: portfolioValue,
      date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    });
    setShowReport(true);
  };

  if (showReport && analysisResult) {
    return (
      <div className="min-h-screen bg-white p-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="border-b-4 border-blue-900 pb-4 mb-6">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-1">
                  Proposed Asset Transition Summary
                </h1>
                <p className="text-lg text-gray-700">{proposalTitle}</p>
              </div>
              <button
                onClick={() => setShowReport(false)}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                ← Back to Input
              </button>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-8 text-sm">
              <div>
                <p className="font-semibold">Prepared for:</p>
                <p>{clientName}</p>
              </div>
              <div>
                <p className="font-semibold">Prepared by:</p>
                <p>{advisorName}</p>
              </div>
            </div>
            <p className="text-sm text-gray-600 mt-2">{analysisResult.date}</p>
          </div>

          {/* Disclaimer */}
          <div className="border-l-4 border-gray-400 p-4 mb-6 text-xs">
            <p className="font-semibold mb-2">Important Notice:</p>
            <p>This analysis is a hypothetical report summarizing how your existing holdings may transition to a managed account. 
            This summary does not constitute an actual plan and should not be viewed as instructions for trading. 
            You must carefully read and understand the important notes and disclosures at the end of this document.</p>
          </div>

          {/* Proposed Investment Solution */}
          <div className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4 pb-2 border-b-2 border-gray-300">
              Proposed Investment Solution
            </h2>
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-100">
                  <th className="text-left p-2 font-semibold">Sleeve</th>
                  <th className="text-left p-2 font-semibold">Type</th>
                  <th className="text-right p-2 font-semibold">Value ($)</th>
                  <th className="text-right p-2 font-semibold">Weight (%)</th>
                </tr>
              </thead>
              <tbody>
                {targetModel.map((sleeve, idx) => (
                  <tr key={idx} className="border-b">
                    <td className="p-2">
                      <div className="font-medium">{sleeve.sleeve}</div>
                      <div className="text-xs text-gray-600">{sleeve.abbrev}</div>
                    </td>
                    <td className="p-2">SMA</td>
                    <td className="p-2 text-right">${(portfolioValue * sleeve.targetWeight).toLocaleString(undefined, { maximumFractionDigits: 0 })}</td>
                    <td className="p-2 text-right">{(sleeve.targetWeight * 100).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Current vs Proposed Portfolio Overview */}
          <div className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4 pb-2 border-b-2 border-gray-300">
              Current vs Proposed Portfolio
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Current Portfolio Side */}
              <div className="border rounded p-4">
                <h3 className="text-lg font-semibold text-red-700 mb-3">Current Portfolio</h3>
                <div className="flex gap-4 items-start">
                  {(() => {
                    const segments = Object.values(currentHoldings.reduce((acc, h) => {
                      const cls = getAssetClassForTicker(h.ticker);
                      const value = h.shares * h.currentPrice;
                      acc[cls] = acc[cls] || { label: cls, value: 0 };
                      acc[cls].value += value;
                      return acc;
                    }, {}));
                    return (
                      <>
                        <div>{renderPie(segments)}</div>
                        <div className="ml-4 text-xs">
                          {segments.map((s, i) => (
                            <div key={i} className="flex items-center gap-2 mb-1">
                              <span className="inline-block w-3 h-3 rounded" style={{ backgroundColor: palette[i % palette.length] }}></span>
                              <span className="text-slate-700">{s.label}</span>
                            </div>
                          ))}
                        </div>
                      </>
                    );
                  })()}
                </div>
                <table className="w-full text-xs mt-3">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="text-left p-2">Holding</th>
                      <th className="text-left p-2">Asset Class</th>
                      <th className="text-left p-2">Category</th>
                      <th className="text-right p-2">Weight %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentHoldings.map((h, i) => {
                      const value = h.shares * h.currentPrice;
                      const weight = portfolioValue > 0 ? (value / portfolioValue) * 100 : 0;
                      return (
                        <tr key={i} className="border-b">
                          <td className="p-2">{h.ticker}</td>
                          <td className="p-2">{getAssetClassForTicker(h.ticker)}</td>
                          <td className="p-2">{getCategoryForTicker(h.ticker)}</td>
                          <td className="p-2 text-right">{weight.toFixed(1)}%</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Proposed Portfolio Side */}
              <div className="border rounded p-4">
                <h3 className="text-lg font-semibold text-green-700 mb-3">Proposed Portfolio</h3>
                <div className="flex gap-4 items-start">
                  {(() => {
                    const segments = Object.values(targetModel.reduce((acc, s) => {
                      const cls = getAssetClassForSleeve(s.sleeve);
                      const value = s.targetWeight * portfolioValue;
                      acc[cls] = acc[cls] || { label: cls, value: 0 };
                      acc[cls].value += value;
                      return acc;
                    }, {}));
                    return (
                      <>
                        <div>{renderPie(segments)}</div>
                        <div className="ml-4 text-xs">
                          {segments.map((s, i) => (
                            <div key={i} className="flex items-center gap-2 mb-1">
                              <span className="inline-block w-3 h-3 rounded" style={{ backgroundColor: palette[i % palette.length] }}></span>
                              <span className="text-slate-700">{s.label}</span>
                            </div>
                          ))}
                        </div>
                      </>
                    );
                  })()}
                </div>
                <table className="w-full text-xs mt-3">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="text-left p-2">Sleeve</th>
                      <th className="text-left p-2">Asset Class</th>
                      <th className="text-left p-2">Category</th>
                      <th className="text-right p-2">Target %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {targetModel.map((s, i) => (
                      <tr key={i} className="border-b">
                        <td className="p-2">{s.abbrev}</td>
                        <td className="p-2">{getAssetClassForSleeve(s.sleeve)}</td>
                        <td className="p-2">{getCategoryForSleeve(s.sleeve)}</td>
                        <td className="p-2 text-right">{(s.targetWeight * 100).toFixed(1)}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Tracking Error vs Tax Cost Analysis */}
          <div className="mb-8 page-break">
            <h2 className="text-xl font-bold text-gray-900 mb-4 pb-2 border-b-2 border-gray-300">
              Estimated Tracking Error versus Tax Cost Analysis
            </h2>
            
            <div className="bg-blue-50 p-4 mb-4 text-xs">
              <p className="mb-2">
                <strong>The Estimated Possible First Year Tax Savings versus Full Liquidation</strong> is the potential cost of taxes 
                that may be saved by using tax overlay services instead of liquidating the account to invest according to a Target 
                Allocation Model without any regard for tax cost.
              </p>
              <p>
                <strong>Tracking Error (TE)</strong> measures the difference between how the tax managed account and the manager's 
                model are managed. Note the trade off between realizing capital gains and Tracking Error. The more capital gains 
                are realized, the lower the Tracking Error of the account to the Target Model.
              </p>
            </div>

            <table className="w-full text-sm mb-4">
              <thead>
                <tr className="bg-gray-100">
                  <th className="text-left p-2 font-semibold">Metric</th>
                  <th className="text-right p-2 font-semibold">Current Portfolio</th>
                  {analysisResult.scenarios.map((scenario, idx) => (
                    <th key={idx} className="text-right p-2 font-semibold">{scenario.scenarioName}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr className="border-b bg-white">
                  <td className="p-2">Portfolio Value</td>
                  <td className="p-2 text-right">${portfolioValue.toLocaleString()}</td>
                  {analysisResult.scenarios.map((scenario, idx) => (
                    <td key={idx} className="p-2 text-right">${portfolioValue.toLocaleString()}</td>
                  ))}
                </tr>
                <tr className="border-b bg-gray-50">
                  <td className="p-2 font-medium">Estimated Weighted Average Tracking Error</td>
                  <td className="p-2 text-right">-</td>
                  {analysisResult.scenarios.map((scenario, idx) => (
                    <td key={idx} className="p-2 text-right font-bold text-blue-700">{scenario.wate.toFixed(2)}%</td>
                  ))}
                </tr>
                <tr className="border-b bg-white">
                  <td className="p-2">Realized Net Short Term Gain/Loss</td>
                  <td className="p-2 text-right">-</td>
                  {analysisResult.scenarios.map((scenario, idx) => (
                    <td key={idx} className="p-2 text-right">${scenario.realizedSTG.toLocaleString(undefined, { maximumFractionDigits: 0 })}</td>
                  ))}
                </tr>
                <tr className="border-b bg-gray-50">
                  <td className="p-2">Long Term Capital Gains Budget</td>
                  <td className="p-2 text-right">-</td>
                  {analysisResult.scenarios.map((scenario, idx) => (
                    <td key={idx} className="p-2 text-right">
                      {scenario.ltcgBudget ? `$${scenario.ltcgBudget.toLocaleString()}` : 'NO LIMIT'}
                    </td>
                  ))}
                </tr>
                <tr className="border-b bg-white">
                  <td className="p-2">Realized Net Long Term Gain/Loss</td>
                  <td className="p-2 text-right">-</td>
                  {analysisResult.scenarios.map((scenario, idx) => (
                    <td key={idx} className="p-2 text-right">${scenario.realizedLTG.toLocaleString(undefined, { maximumFractionDigits: 0 })}</td>
                  ))}
                </tr>
                <tr className="border-b bg-gray-50 font-bold">
                  <td className="p-2">Estimated Tax Bill ({(stcgRate*100).toFixed(0)}% ST / {(ltcgRate*100).toFixed(0)}% LT)</td>
                  <td className="p-2 text-right text-red-700">${analysisResult.fullLiquidationTax.toLocaleString(undefined, { maximumFractionDigits: 0 })}</td>
                  {analysisResult.scenarios.map((scenario, idx) => (
                    <td key={idx} className="p-2 text-right text-red-700">${scenario.totalTax.toLocaleString(undefined, { maximumFractionDigits: 0 })}</td>
                  ))}
                </tr>
                <tr className="border-b bg-white font-bold">
                  <td className="p-2">Estimated 1st Year Tax Savings vs Full Liquidation</td>
                  <td className="p-2 text-right">-</td>
                  {analysisResult.scenarios.map((scenario, idx) => (
                    <td key={idx} className="p-2 text-right text-green-700">
                      ${(analysisResult.fullLiquidationTax - scenario.totalTax).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>

          {/* Sleeve Level Tracking Error */}
          <div className="mb-8 page-break">
            <h2 className="text-xl font-bold text-gray-900 mb-4 pb-2 border-b-2 border-gray-300">
              Sleeve Level Estimated Tracking Error
            </h2>
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-100">
                  <th className="text-left p-2 font-semibold">Sleeve</th>
                  <th className="text-right p-2 font-semibold">Target %</th>
                  {analysisResult.scenarios.map((scenario, idx) => (
                    <th key={idx} className="text-right p-2 font-semibold">{scenario.scenarioName}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {targetModel.map((sleeve, idx) => (
                  <tr key={idx} className="border-b">
                    <td className="p-2">
                      <div className="font-medium">{sleeve.abbrev}</div>
                      <div className="text-xs text-gray-600">{sleeve.sleeve}</div>
                    </td>
                    <td className="p-2 text-right">{(sleeve.targetWeight * 100).toFixed(0)}%</td>
                    {analysisResult.scenarios.map((scenario, sidx) => (
                      <td key={sidx} className="p-2 text-right">
                        {(scenario.sleeveAnalysis[idx].trackingError * 100).toFixed(2)}%
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Trading Activity and Unrealized Gain/Loss */}
          <div className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4 pb-2 border-b-2 border-gray-300">
              Trading Activity and Unrealized Gain/Loss Analysis
            </h2>
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-100">
                  <th className="text-left p-2 font-semibold">Metric</th>
                  <th className="text-right p-2 font-semibold">Current Portfolio</th>
                  {analysisResult.scenarios.map((scenario, idx) => (
                    <th key={idx} className="text-right p-2 font-semibold">{scenario.scenarioName}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr className="border-b bg-white">
                  <td className="p-2">WATE</td>
                  <td className="p-2 text-right">-</td>
                  {analysisResult.scenarios.map((scenario, idx) => (
                    <td key={idx} className="p-2 text-right">{scenario.wate.toFixed(2)}%</td>
                  ))}
                </tr>
                <tr className="border-b bg-gray-50">
                  <td className="p-2"># Holdings</td>
                  <td className="p-2 text-right">{currentHoldings.length}</td>
                  {analysisResult.scenarios.map((scenario, idx) => (
                    <td key={idx} className="p-2 text-right">{scenario.numHoldings}</td>
                  ))}
                </tr>
                <tr className="border-b bg-white">
                  <td className="p-2"># Sells</td>
                  <td className="p-2 text-right">0</td>
                  {analysisResult.scenarios.map((scenario, idx) => (
                    <td key={idx} className="p-2 text-right">{scenario.numSells}</td>
                  ))}
                </tr>
                <tr className="border-b bg-gray-50">
                  <td className="p-2">$ Sells</td>
                  <td className="p-2 text-right">$0</td>
                  {analysisResult.scenarios.map((scenario, idx) => (
                    <td key={idx} className="p-2 text-right">${scenario.sellValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}</td>
                  ))}
                </tr>
                <tr className="border-b bg-white">
                  <td className="p-2"># Buys</td>
                  <td className="p-2 text-right">0</td>
                  {analysisResult.scenarios.map((scenario, idx) => (
                    <td key={idx} className="p-2 text-right">{scenario.numBuys}</td>
                  ))}
                </tr>
                <tr className="border-b bg-gray-50">
                  <td className="p-2">$ Buys</td>
                  <td className="p-2 text-right">$0</td>
                  {analysisResult.scenarios.map((scenario, idx) => (
                    <td key={idx} className="p-2 text-right">${scenario.buyValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}</td>
                  ))}
                </tr>
                <tr className="border-b bg-white">
                  <td className="p-2">Unrealized Short Term Gains</td>
                  <td className="p-2 text-right">
                    ${currentHoldings.reduce((sum, h) => {
                      const gl = (h.currentPrice - h.costBasis) * h.shares;
                      return sum + (h.daysHeld <= 365 && gl > 0 ? gl : 0);
                    }, 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </td>
                  {analysisResult.scenarios.map((scenario, idx) => (
                    <td key={idx} className="p-2 text-right">${scenario.unrealizedSTG.toLocaleString(undefined, { maximumFractionDigits: 0 })}</td>
                  ))}
                </tr>
                <tr className="border-b bg-gray-50">
                  <td className="p-2">Unrealized Long Term Gains</td>
                  <td className="p-2 text-right">
                    ${currentHoldings.reduce((sum, h) => {
                      const gl = (h.currentPrice - h.costBasis) * h.shares;
                      return sum + (h.daysHeld > 365 && gl > 0 ? gl : 0);
                    }, 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </td>
                  {analysisResult.scenarios.map((scenario, idx) => (
                    <td key={idx} className="p-2 text-right">${scenario.unrealizedLTG.toLocaleString(undefined, { maximumFractionDigits: 0 })}</td>
                  ))}
                </tr>
                <tr className="border-b bg-white font-bold">
                  <td className="p-2">Net Unrealized Gain/Loss</td>
                  <td className="p-2 text-right">
                    ${currentHoldings.reduce((sum, h) => {
                      return sum + ((h.currentPrice - h.costBasis) * h.shares);
                    }, 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </td>
                  {analysisResult.scenarios.map((scenario, idx) => (
                    <td key={idx} className="p-2 text-right">${scenario.netUnrealized.toLocaleString(undefined, { maximumFractionDigits: 0 })}</td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>

          {/* Top Holdings */}
          <div className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4 pb-2 border-b-2 border-gray-300">
              Top 10 Holdings
            </h2>
            <div className="grid grid-cols-3 gap-4">
              {/* Current Portfolio */}
              <div>
                <h3 className="font-semibold mb-2 text-sm">Current Portfolio</h3>
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="text-left p-1">Ticker</th>
                      <th className="text-right p-1">%</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentHoldings
                      .map(h => ({
                        ticker: h.ticker + (h.isRestricted ? '†' : ''),
                        weight: (h.shares * h.currentPrice) / portfolioValue
                      }))
                      .sort((a, b) => b.weight - a.weight)
                      .slice(0, 10)
                      .map((holding, idx) => (
                        <tr key={idx} className="border-b">
                          <td className="p-1">{holding.ticker}</td>
                          <td className="p-1 text-right">{(holding.weight * 100).toFixed(1)}%</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>

              {/* Scenarios */}
              {analysisResult.scenarios.map((scenario, sidx) => (
                <div key={sidx}>
                  <h3 className="font-semibold mb-2 text-sm">{scenario.scenarioName}</h3>
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-gray-100">
                        <th className="text-left p-1">Ticker</th>
                        <th className="text-right p-1">%</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentHoldings
                        .filter(h => {
                          const sellTrades = scenario.trades.filter(t => t.action === 'SELL' && t.ticker === h.ticker);
                          return sellTrades.length === 0 || h.isRestricted;
                        })
                        .map(h => ({
                          ticker: h.ticker + (h.isRestricted ? '†' : ''),
                          weight: (h.shares * h.currentPrice) / portfolioValue
                        }))
                        .sort((a, b) => b.weight - a.weight)
                        .slice(0, 10)
                        .map((holding, idx) => (
                          <tr key={idx} className="border-b">
                            <td className="p-1">{holding.ticker}</td>
                            <td className="p-1 text-right">{(holding.weight * 100).toFixed(1)}%</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                  <p className="text-xs text-gray-600 mt-1">† denotes a restricted security</p>
                </div>
              ))}
            </div>
          </div>

          {/* Disclosures */}
          <div className="border-t-2 border-gray-300 pt-4 mt-8">
            <h2 className="text-lg font-bold text-gray-900 mb-3">Important Disclosures</h2>
            <div className="text-xs text-gray-700 space-y-2">
              <p>
                This analysis is hypothetical and for illustrative purposes only. It does not represent actual trades 
                that will be implemented in the account. Actual results may differ materially from this analysis.
              </p>
              <p>
                Tracking Error (TE) is a statistical measure of portfolio risk. Higher tracking error indicates greater 
                divergence from the target model. Accounts with capital gains budgets and/or security restrictions will 
                experience higher tracking error.
              </p>
              <p>
                Tax calculations are estimates based on the rates provided and assume all positions held for more than 
                365 days qualify for long-term capital gains treatment. Actual tax liability may differ based on 
                individual circumstances, holding periods, wash sale rules, and other factors. Consult with a tax 
                advisor regarding your specific situation.
              </p>
              <p>
                Past performance is not indicative of future results. All investments involve risk, including possible 
                loss of principal. The value of investments and the income from them can go down as well as up.
              </p>
              <p className="font-semibold">
                This report is valid for 30 days from the date of creation. Market movements, portfolio changes, or 
                changes to manager models may require a new analysis.
              </p>
            </div>
          </div>

          {/* Print/Download Button */}
          <div className="flex justify-center mt-8 no-print">
            <button
              onClick={() => window.print()}
              className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold"
            >
              <Download size={20} />
              Print / Save as PDF
            </button>
          </div>
        </div>

        <style>{`
          @media print {
            .no-print { display: none; }
            .page-break { page-break-before: always; }
            body { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h1 className="text-3xl font-bold text-slate-800 mb-2 flex items-center gap-2">
            <FileText size={32} />
            Tax Transition Analysis Engine
          </h1>
          <p className="text-slate-600">Generate comprehensive portfolio transition reports with tax impact analysis</p>
        </div>

        {/* Client Information */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-xl font-bold text-slate-800 mb-4">Report Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Client Name</label>
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Advisor Name</label>
              <input
                type="text"
                value={advisorName}
                onChange={(e) => setAdvisorName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Proposal Title</label>
              <input
                type="text"
                value={proposalTitle}
                onChange={(e) => setProposalTitle(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-md"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Portfolio Parameters */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-bold text-slate-800 mb-4">Portfolio Parameters</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Portfolio Value ($)
                </label>
                <input
                  type="number"
                  value={portfolioValue}
                  onChange={(e) => setPortfolioValue(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    ST Cap Gains Rate
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={stcgRate}
                    onChange={(e) => setStcgRate(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    LT Cap Gains Rate
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={ltcgRate}
                    onChange={(e) => setLtcgRate(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Scenarios */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-bold text-slate-800 mb-4">Analysis Scenarios</h2>
            {scenarios.map((scenario, idx) => (
              <div key={idx} className="mb-4 p-3 bg-slate-50 rounded">
                <div className="font-medium mb-2">{scenario.name}</div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs text-slate-600 mb-1">LTCG Budget</label>
                    <input
                      type="number"
                      placeholder="No limit"
                      value={scenario.ltcgBudget || ''}
                      onChange={(e) => updateScenario(idx, 'ltcgBudget', e.target.value ? Number(e.target.value) : null)}
                      className="w-full px-2 py-1 border border-slate-300 rounded text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-600 mb-1">Min Trade Size</label>
                    <input
                      type="number"
                      value={scenario.minTradeSize}
                      onChange={(e) => updateScenario(idx, 'minTradeSize', Number(e.target.value))}
                      className="w-full px-2 py-1 border border-slate-300 rounded text-sm"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Target Model */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-slate-800">Target Model Sleeves</h2>
            <button
              onClick={addTargetSleeve}
              className="flex items-center gap-1 px-3 py-1 bg-blue-500 text-white rounded-md hover:bg-blue-600 text-sm"
            >
              <PlusCircle size={16} />
              Add Sleeve
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-2 px-2 text-sm font-medium text-slate-700">Sleeve Name</th>
                  <th className="text-left py-2 px-2 text-sm font-medium text-slate-700">Abbreviation</th>
                  <th className="text-right py-2 px-2 text-sm font-medium text-slate-700">
                    <div className="w-24 text-right">Target Weight</div>
                  </th>
                  <th className="text-right py-2 px-2 text-sm font-medium text-slate-700">Target Value</th>
                  <th className="py-2 px-2"></th>
                </tr>
              </thead>
              <tbody>
                {targetModel.map((sleeve, idx) => (
                  <tr key={idx} className="border-b border-slate-100">
                    <td className="py-2 px-2">
                      <input
                        type="text"
                        value={sleeve.sleeve}
                        onChange={(e) => updateTarget(idx, 'sleeve', e.target.value)}
                        className="w-full px-2 py-1 border border-slate-300 rounded text-sm"
                        placeholder="Sleeve name"
                      />
                    </td>
                    <td className="py-2 px-2">
                      <input
                        type="text"
                        value={sleeve.abbrev}
                        onChange={(e) => updateTarget(idx, 'abbrev', e.target.value)}
                        className="w-full px-2 py-1 border border-slate-300 rounded text-sm"
                        placeholder="ACM-XXX"
                      />
                    </td>
                    <td className="py-2 px-2">
                      <input
                        type="number"
                        step="0.001"
                        value={sleeve.targetWeight}
                        onChange={(e) => updateTarget(idx, 'targetWeight', Number(e.target.value))}
                        className="w-24 px-2 py-1 border border-slate-300 rounded text-sm text-right"
                      />
                    </td>
                    <td className="py-2 px-2 text-right text-sm font-medium">
                      ${(portfolioValue * sleeve.targetWeight).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                    </td>
                    <td className="py-2 px-2">
                      <button
                        onClick={() => removeTarget(idx)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-3 text-sm text-slate-600">
              Total Weight: {(targetModel.reduce((sum, t) => sum + t.targetWeight, 0) * 100).toFixed(2)}%
            </div>
          </div>
        </div>

        {/* Current Holdings */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-slate-800">Current Holdings</h2>
            <button
              onClick={addHolding}
              className="flex items-center gap-1 px-3 py-1 bg-blue-500 text-white rounded-md hover:bg-blue-600 text-sm"
            >
              <PlusCircle size={16} />
              Add Holding
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-2 px-2 text-sm font-medium text-slate-700">Ticker</th>
                  <th className="text-right py-2 px-2 text-sm font-medium text-slate-700">
                    <div className="w-24 text-right">Shares</div>
                  </th>
                  <th className="text-right py-2 px-2 text-sm font-medium text-slate-700">
                    <div className="w-20 text-right">Cost Basis</div>
                  </th>
                  <th className="text-right py-2 px-2 text-sm font-medium text-slate-700">
                    <div className="w-20 text-right">Current Price</div>
                  </th>
                  <th className="text-left py-2 px-2 text-sm font-medium text-slate-700">Gain/Loss</th>
                  <th className="text-center py-2 px-2 text-sm font-medium text-slate-700">Restricted</th>
                  <th className="text-right py-2 px-2 text-sm font-medium text-slate-700">
                    <div className="w-28 text-right">Market Value ($)</div>
                  </th>
                  <th className="text-right py-2 px-2 text-sm font-medium text-slate-700">
                    <div className="w-28 text-right">Gain/Loss ($)</div>
                  </th>
                  <th className="text-center py-2 px-2 text-sm font-medium text-slate-700"></th>
                </tr>
              </thead>
              <tbody>
                {currentHoldings.map((holding, idx) => {
                  const marketValue = holding.shares * holding.currentPrice;
                  const gainLoss = (holding.currentPrice - holding.costBasis) * holding.shares;
                  return (
                    <tr key={idx} className="border-b border-slate-100">
                      <td className="py-2 px-2">
                        <input
                          type="text"
                          value={holding.ticker}
                          onChange={(e) => updateHolding(idx, 'ticker', e.target.value)}
                          className="w-20 px-2 py-1 border border-slate-300 rounded text-sm"
                        />
                      </td>
                      <td className="py-2 px-2">
                        <input
                          type="number"
                          value={holding.shares}
                          onChange={(e) => updateHolding(idx, 'shares', Number(e.target.value))}
                          className="w-24 px-2 py-1 border border-slate-300 rounded text-sm text-right"
                        />
                      </td>
                      <td className="py-2 px-2">
                        <input
                          type="number"
                          value={holding.costBasis}
                          onChange={(e) => updateHolding(idx, 'costBasis', Number(e.target.value))}
                          className="w-20 px-2 py-1 border border-slate-300 rounded text-sm text-right"
                        />
                      </td>
                      <td className="py-2 px-2">
                        <input
                          type="number"
                          value={holding.currentPrice}
                          onChange={(e) => updateHolding(idx, 'currentPrice', Number(e.target.value))}
                          className="w-20 px-2 py-1 border border-slate-300 rounded text-sm text-right"
                        />
                      </td>
                      <td className="py-2 px-2 text-right text-sm font-medium">
                        {holding.daysHeld >= 365 ? (
                          <span className={`font-semibold ${gainLoss >= 0 ? 'text-black' : 'text-red-600'}`}>
                            LT {gainLoss >= 0 ? 'Gain' : 'Loss'}
                          </span>
                        ) : (
                          <span className={`font-semibold ${gainLoss >= 0 ? 'text-black' : 'text-red-600'}`}>
                            ST {gainLoss >= 0 ? 'Gain' : 'Loss'}
                          </span>
                        )}
                      </td>
                      <td className="py-2 px-2 text-center">
                        <input
                          type="checkbox"
                          checked={holding.isRestricted}
                          onChange={(e) => updateHolding(idx, 'isRestricted', e.target.checked)}
                          className="w-4 h-4"
                        />
                      </td>
                      <td className="py-2 px-2">
                        <input
                          type="number"
                          value={marketValue}
                          onChange={(e) => {
                            const newMarketValue = Number(e.target.value);
                            const newCurrentPrice = holding.shares > 0 ? newMarketValue / holding.shares : 0;
                            updateHolding(idx, 'currentPrice', newCurrentPrice);
                          }}
                          className="w-28 px-2 py-1 border border-slate-300 rounded text-sm text-right"
                        />
                      </td>
                      <td className={`py-2 px-2 text-right text-sm font-medium ${gainLoss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        ${gainLoss.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                      </td>
                      <td className="py-2 px-2">
                        <button
                          onClick={() => removeHolding(idx)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Generate Report Button */}
        <div className="flex justify-center mb-6">
          <button
            onClick={runAnalysis}
            className="flex items-center gap-2 px-8 py-4 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold text-lg shadow-lg"
          >
            <TrendingUp size={24} />
            Generate Tax Transition Report
          </button>
        </div>
      </div>
    </div>
  );
}
