import { useState, useEffect } from 'react';
import { createChart } from 'lightweight-charts';

// ==================== MOCK DATA ====================
const mockData = {
  price: 43250.75,
  change24h: 2.34,
  high24h: 43800.00,
  low24h: 42100.50,
  volume24h: 24500000000,
  lastUpdate: new Date().toISOString(),
  regime: {
    type: 'ACCUMULATION',
    score: 78,
    confidence: 'HIGH'
  },
  flashScores: {
    bottom: 64,
    top: 18,
    accumulation: 78,
    distribution: 22,
    breakout: 51,
    liquidation: 37
  },
  signalEvidence: [
    'Volume expansion detected',
    'Volatility compression pattern',
    'Momentum stabilization at support',
    'Price near structural support zone',
    'Selling pressure decreasing'
  ],
  flashHistory: [
    { id: 1, time: '14:30:00', type: 'ACCUMULATION', score: 82, price: 42800.00, confidence: 'HIGH' },
    { id: 2, time: '16:45:00', type: 'BOTTOM', score: 71, price: 43100.50, confidence: 'HIGH' },
    { id: 3, time: '18:20:00', type: 'ACCUMULATION', score: 76, price: 42950.25, confidence: 'MEDIUM' },
    { id: 4, time: '20:15:00', type: 'ACCUMULATION', score: 78, price: 43150.75, confidence: 'HIGH' },
    { id: 5, time: '22:00:00', type: 'BREAKOUT', score: 58, price: 43300.00, confidence: 'MEDIUM' }
  ]
};

// ==================== CHART DATA ====================
const generateChartData = () => {
  const data = [];
  let price = 42000;
  for (let i = 0; i < 100; i++) {
    const time = Math.floor(Date.now() / 1000) - (100 - i) * 3600;
    const open = price;
    const close = price + (Math.random() - 0.5) * 500;
    const high = Math.max(open, close) + Math.random() * 200;
    const low = Math.min(open, close) - Math.random() * 200;
    const volume = 1000000 + Math.random() * 2000000;
    data.push({ time, open, high, low, close, volume });
    price = close;
  }
  return data;
};

// ==================== COLORS ====================
const flashColors = {
  BOTTOM: '#10b981',
  TOP: '#ef4444',
  ACCUMULATION: '#3b82f6',
  DISTRIBUTION: '#f59e0b',
  BREAKOUT: '#8b5cf6',
  LIQUIDATION: '#ec4899'
};

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#0a0e17',
    color: '#f3f4f6',
    padding: '16px',
    fontFamily: 'system-ui, -apple-system, sans-serif'
  },
  wrapper: {
    maxWidth: '800px',
    margin: '0 auto'
  },
  card: {
    backgroundColor: '#111827',
    border: '1px solid #1f2937',
    borderRadius: '12px',
    padding: '16px',
    marginBottom: '16px'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px'
  },
  title: {
    fontSize: '24px',
    fontWeight: 'bold',
    margin: 0
  },
  subtitle: {
    fontSize: '12px',
    color: '#9ca3af',
    margin: 0
  },
  liveIndicator: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  pulse: {
    width: '8px',
    height: '8px',
    backgroundColor: '#10b981',
    borderRadius: '50%',
    animation: 'pulse 2s infinite'
  },
  price: {
    fontSize: '32px',
    fontWeight: 'bold',
    fontFamily: 'monospace'
  },
  label: {
    fontSize: '12px',
    color: '#9ca3af',
    marginBottom: '4px'
  },
  value: {
    fontFamily: 'monospace',
    fontSize: '14px'
  },
  grid3: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '8px'
  },
  scoreBox: {
    backgroundColor: '#0a0e17',
    borderRadius: '8px',
    padding: '12px'
  },
  progressBar: {
    width: '100%',
    height: '4px',
    backgroundColor: '#1f2937',
    borderRadius: '2px',
    marginTop: '8px',
    overflow: 'hidden'
  },
  progressFill: {
    height: '100%',
    borderRadius: '2px',
    transition: 'width 0.3s ease'
  },
  timeframeBtn: {
    padding: '4px 8px',
    fontSize: '10px',
    backgroundColor: '#0a0e17',
    color: '#9ca3af',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
  },
  timeframeActive: {
    padding: '4px 8px',
    fontSize: '10px',
    backgroundColor: '#3b82f6',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
  },
  flashBadge: {
    padding: '2px 8px',
    borderRadius: '4px',
    fontSize: '10px',
    fontWeight: 'bold',
    color: 'black'
  },
  table: {
    width: '100%',
    fontSize: '12px',
    borderCollapse: 'collapse'
  },
  th: {
    textAlign: 'left',
    padding: '8px',
    color: '#9ca3af',
    fontSize: '10px',
    borderBottom: '1px solid #1f2937'
  },
  td: {
    padding: '8px',
    borderBottom: '1px solid #1f2937'
  },
  disclaimer: {
    textAlign: 'center',
    marginTop: '20px',
    fontSize: '10px',
    color: '#6b7280'
  }
};

// ==================== COMPONENTS ====================
function Header({ data }) {
  const time = new Date(data.lastUpdate).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  });
  
  return (
    <div style={styles.header}>
      <div>
        <h1 style={styles.title}>⚡ BTC Flash</h1>
        <p style={styles.subtitle}>Market Regime Detection</p>
      </div>
      <div style={styles.liveIndicator}>
        <div style={styles.pulse}></div>
        <span style={{ fontSize: '12px', color: '#9ca3af' }}>
          Live • {time}
        </span>
      </div>
    </div>
  );
}

function PriceCard({ data }) {
  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(price);
  };
  
  const formatVolume = (volume) => {
    if (volume >= 1e9) return `$${(volume / 1e9).toFixed(2)}B`;
    if (volume >= 1e6) return `$${(volume / 1e6).toFixed(2)}M`;
    return `$${volume.toFixed(0)}`;
  };
  
  const isPositive = data.change24h >= 0;
  
  return (
    <div style={styles.card}>
      <div style={styles.label}>BTC/USD</div>
      <div style={styles.price}>{formatPrice(data.price)}</div>
      <div style={{ 
        fontSize: '14px', 
        color: isPositive ? '#10b981' : '#ef4444',
        marginTop: '4px',
        fontWeight: 'bold'
      }}>
        {isPositive ? '+' : ''}{data.change24h}% (24h)
      </div>
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: '1fr 1fr', 
        gap: '16px', 
        marginTop: '16px' 
      }}>
        <div>
          <div style={styles.label}>24h High</div>
          <div style={styles.value}>{formatPrice(data.high24h)}</div>
        </div>
        <div>
          <div style={styles.label}>24h Low</div>
          <div style={styles.value}>{formatPrice(data.low24h)}</div>
        </div>
        <div>
          <div style={styles.label}>24h Volume</div>
          <div style={styles.value}>{formatVolume(data.volume24h)}</div>
        </div>
      </div>
    </div>
  );
}

function MarketRegime({ data }) {
  return (
    <div style={styles.card}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center' 
      }}>
        <div>
          <div style={styles.label}>Current Market Regime</div>
          <div style={{ 
            fontSize: '20px', 
            fontWeight: 'bold', 
            color: flashColors[data.type] || '#6b7280',
            marginTop: '4px'
          }}>
            {data.type}
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ 
            fontSize: '28px', 
            fontWeight: 'bold', 
            fontFamily: 'monospace' 
          }}>
            {data.score}<span style={{ fontSize: '16px' }}>/100</span>
          </div>
          <div style={{ 
            fontSize: '12px', 
            color: data.confidence === 'HIGH' ? '#10b981' : '#f59e0b',
            fontWeight: 'bold',
            marginTop: '4px'
          }}>
            Confidence: {data.confidence}
          </div>
        </div>
      </div>
    </div>
  );
}

function FlashScoreGrid({ scores }) {
  return (
    <div style={styles.card}>
      <h2 style={{ fontSize: '14px', color: '#9ca3af', marginBottom: '12px' }}>
        Flash Score Grid
      </h2>
      <div style={styles.grid3}>
        {Object.entries(scores).map(([key, value]) => (
          <div key={key} style={styles.scoreBox}>
            <div style={{ 
              fontSize: '10px', 
              color: '#9ca3af', 
              marginBottom: '4px',
              textTransform: 'uppercase'
            }}>
              {key}
            </div>
            <div style={{ 
              fontSize: '20px', 
              fontWeight: 'bold', 
              fontFamily: 'monospace',
              color: flashColors[key.toUpperCase()] || '#6b7280'
            }}>
              {value}
            </div>
            <div style={styles.progressBar}>
              <div style={{
                ...styles.progressFill,
                width: `${value}%`,
                backgroundColor: flashColors[key.toUpperCase()] || '#6b7280'
              }}></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function BTCChart() {
  const chartContainerRef = useState(null)[0];
  const [timeframe, setTimeframe] = useState('1H');
  const chartRef = useState(null)[0];
  
  useEffect(() => {
    const container = document.getElementById('chart-container');
    if (!container) return;
    
    const chart = createChart(container, {
      layout: {
        background: { color: '#111827' },
        textColor: '#9ca3af',
      },
      grid: {
        vertLines: { color: '#1f2937' },
        horzLines: { color: '#1f2937' },
      },
      width: container.clientWidth,
      height: 300,
    });
    
    const candleSeries = chart.addCandlestickSeries({
      upColor: '#10b981',
      downColor: '#ef4444',
      borderVisible: false,
      wickUpColor: '#10b981',
      wickDownColor: '#ef4444',
    });
    
    candleSeries.setData(generateChartData());
    
    const handleResize = () => {
      chart.applyOptions({ width: container.clientWidth });
    };
    
    window.addEventListener('resize', handleResize);
    
    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
  }, []);
  
  return (
    <div style={styles.card}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '12px'
      }}>
        <h2 style={{ fontSize: '14px', color: '#9ca3af', margin: 0 }}>
          BTC/USD Chart
        </h2>
        <div style={{ display: 'flex', gap: '4px' }}>
          {['5m', '15m', '1H', '4H', '1D'].map(tf => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              style={timeframe === tf ? styles.timeframeActive : styles.timeframeBtn}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>
      <div id="chart-container" style={{ width: '100%' }}></div>
    </div>
  );
}

function SignalExplanation({ type, score, confidence, evidence }) {
  return (
    <div style={{
      ...styles.card,
      border: `2px solid ${flashColors[type] || '#6b7280'}`
    }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '12px'
      }}>
        <div>
          <h2 style={{ 
            fontSize: '18px', 
            fontWeight: 'bold', 
            color: flashColors[type] || '#6b7280',
            margin: 0
          }}>
            {type} FLASH
          </h2>
          <p style={{ fontSize: '12px', color: '#9ca3af', margin: '4px 0 0 0' }}>
            Market conditions are consistent with {type.toLowerCase()}
          </p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ 
            fontSize: '28px', 
            fontWeight: 'bold', 
            fontFamily: 'monospace'
          }}>
            {score}<span style={{ fontSize: '16px' }}>/100</span>
          </div>
          <div style={{ 
            fontSize: '12px', 
            color: confidence === 'HIGH' ? '#10b981' : '#f59e0b',
            fontWeight: 'bold',
            marginTop: '4px'
          }}>
            Confidence: {confidence}
          </div>
        </div>
      </div>
      
      <div style={{ marginTop: '12px' }}>
        <h3 style={{ fontSize: '12px', color: '#9ca3af', marginBottom: '8px' }}>
          Evidence:
        </h3>
        {evidence.map((item, index) => (
          <div key={index} style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '8px',
            marginBottom: '6px',
            fontSize: '12px'
          }}>
            <span style={{ color: '#10b981' }}>✓</span>
            <span>{item}</span>
          </div>
        ))}
      </div>
      
      <div style={{
        marginTop: '16px',
        padding: '12px',
        backgroundColor: '#0a0e17',
        borderRadius: '8px',
        fontSize: '10px',
        color: '#9ca3af'
      }}>
        <strong>Disclaimer:</strong> This is an analytical probability signal, not guaranteed trading advice.
      </div>
    </div>
  );
}

function FlashHistory({ history }) {
  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(price);
  };
  
  return (
    <div style={styles.card}>
      <h2 style={{ fontSize: '14px', color: '#9ca3af', marginBottom: '12px' }}>
        Recent Flash History
      </h2>
      <div style={{ overflowX: 'auto' }}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Time</th>
              <th style={styles.th}>Flash</th>
              <th style={styles.th}>Score</th>
              <th style={styles.th}>BTC Price</th>
              <th style={styles.th}>Confidence</th>
            </tr>
          </thead>
          <tbody>
            {history.map((item) => (
              <tr key={item.id}>
                <td style={{ ...styles.td, fontFamily: 'monospace' }}>{item.time}</td>
                <td style={styles.td}>
                  <span style={{
                    ...styles.flashBadge,
                    backgroundColor: flashColors[item.type]
                  }}>
                    {item.type}
                  </span>
                </td>
                <td style={{ ...styles.td, fontFamily: 'monospace' }}>{item.score}</td>
                <td style={{ ...styles.td, fontFamily: 'monospace' }}>{formatPrice(item.price)}</td>
                <td style={{
                  ...styles.td,
                  color: item.confidence === 'HIGH' ? '#10b981' : '#f59e0b',
                  fontWeight: 'bold'
                }}>
                  {item.confidence}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ==================== MAIN APP ====================
function App() {
  const [data, setData] = useState(mockData);
  
  return (
    <div style={styles.container}>
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        * {
          box-sizing: border-box;
        }
        body {
          margin: 0;
        }
      `}</style>
      
      <div style={styles.wrapper}>
        <Header data={data} />
        <PriceCard data={data} />
        <MarketRegime data={data.regime} />
        <FlashScoreGrid scores={data.flashScores} />
        <BTCChart />
        <SignalExplanation 
          type="ACCUMULATION"
          score={78}
          confidence="HIGH"
          evidence={data.signalEvidence}
        />
        <FlashHistory history={data.flashHistory} />
        
        <div style={styles.disclaimer}>
          Analytical probabilities only. Not financial advice.
        </div>
      </div>
    </div>
  );
}

export default App;
