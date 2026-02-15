import streamlit as st
import yfinance as yf

# --- 1. APP CONFIGURATION ---
st.set_page_config(page_title="Intraday AI Master", page_icon="📈", layout="wide")

st.title("📈 AI Intraday Trading Tool (Pro Version)")
st.markdown("Analyze Market Data + Chart Patterns using AI")

# --- 2. SIDEBAR (CONTROLS & TIMEFRAME) ---
st.sidebar.header("⚙️ Data Settings")

st.sidebar.subheader("⏱️ Select Chart Timeframe")
selected_tf = st.sidebar.selectbox("Aapko kaunsa chart dekhna hai?", 
                                   ["15 Minute", "1 Hour", "1 Day", "1 Week", "1 Month"])

st.sidebar.divider()
pcr_value = st.sidebar.number_input("Put-Call Ratio (PCR)", value=0.80, step=0.05)
fii_data = st.sidebar.text_input("FII Data (e.g., Sold -1500Cr)", "Neutral")
dii_data = st.sidebar.text_input("DII Data (e.g., Bought +1000Cr)", "Neutral") # <-- DII ADD HO GAYA
news_mood = st.sidebar.selectbox("Market News Mood", ["Positive", "Negative", "Neutral", "Mixed"])

tf_mapping = {
    "15 Minute": {"period": "5d", "interval": "15m"},
    "1 Hour": {"period": "1mo", "interval": "1h"},
    "1 Day": {"period": "1y", "interval": "1d"},
    "1 Week": {"period": "5y", "interval": "1wk"},
    "1 Month": {"period": "10y", "interval": "1mo"}
}

period = tf_mapping[selected_tf]["period"]
interval = tf_mapping[selected_tf]["interval"]

# --- 3. LIVE MARKET DATA ---
col1, col2 = st.columns([1, 2])

with col1:
    st.subheader(f"📊 Live Nifty ({selected_tf} Data)")
    try:
        nifty = yf.Ticker("^NSEI")
        data = nifty.history(period=period, interval=interval)
        
        if not data.empty:
            current_price = data['Close'].iloc[-1]
            open_price = data['Open'].iloc[-1]
            change = current_price - open_price
            p_change = (change / open_price) * 100
            
            st.metric("NIFTY 50", f"{current_price:.2f}", f"{change:.2f} ({p_change:.2f}%)")
            
            trend = "BULLISH 🟢" if change > 0 else "BEARISH 🔴"
            st.info(f"Price Trend: {trend}")
            
            st.subheader(f"📈 {selected_tf} Trend Graph")
            st.line_chart(data['Close'])
        else:
            st.warning("Market data currently unavailable.")
            current_price = 0
            trend = "Unknown"
            
    except Exception as e:
        st.error("Market Data Error")
        current_price = 0
        trend = "Unknown"

# --- 4. CHART UPLOADER ---
with col2:
    st.subheader("🖼️ Upload Chart Screenshot")
    uploaded_file = st.file_uploader("Upload TradingView/Broker Chart", type=["jpg", "png", "jpeg"])
    
    if uploaded_file is not None:
        st.image(uploaded_file, caption="Your Chart", use_container_width=True)
        st.success("✅ Image Loaded for AI Context")
    else:
        st.warning("⚠️ Please upload a chart image for better accuracy.")

# --- 5. AI PROMPT GENERATOR (EXACT LEVELS & TARGETS) ---
st.divider()
st.subheader("🤖 Final AI Prompt (Exact Trade Setup Mode)")

ai_prompt = f"""
ACT AS A STRICT SEBI REGISTERED ANALYST, RISK MANAGER & TRADING PSYCHOLOGIST. I AM PROVIDING A CHART IMAGE AND THIS DATA:

1. LIVE PRICE: {current_price:.2f} (Trend: {trend} on {selected_tf} timeframe)
2. PCR RATIO: {pcr_value} (Logic: <0.7 Oversold, >1.4 Overbought)
3. INSTITUTIONAL ACTION: FII: {fii_data} | DII: {dii_data} (Analyze the net effect)
4. NEWS MOOD: {news_mood}

CRITICAL TASKS:
A. MULTI-TIMEFRAME & TRAP DETECTION:
- Check for divergence between Price action and backend Data (PCR and FII/DII Net Flow).
- Warn strictly if it's a retail trap.

B. CANDLESTICK & PATTERN PSYCHOLOGY (Analyze the attached image):
- Identify where retail stop-losses are placed and where Smart Money is hunting.

OUTPUT REQUIRED (STRICT FORMAT):
1. 🚨 TRAP ALERT: "STRICT WARNING" or "CLEAR SETUP".
2. 🧠 PSYCHOLOGY: 2 lines on buyer/seller control.
3. 📊 DATA MATCH: Does FII/DII & PCR support the chart? (Yes/No with 1 line reason).
4. 🎯 EXACT TRADE SETUP: Provide exact numerical levels based on chart structure.
   - 📌 TRADE: [BUY (Call) / SELL (Put) / AVOID]
   - 🚪 ENTRY LEVEL: [Exact Price point]
   - 🛑 STOP LOSS: [Exact Price point]
   - 🎯 TARGET 1: [Exact Price point]
   - 🚀 TARGET 2: [Exact Price point]
   - ⚖️ RISK/REWARD: [e.g., 1:2 or 1:3]
   (If it's a Trap or No-Trade zone, write "NO TRADE ZONE - CAPITAL PROTECTION DAY")
"""

st.code(ai_prompt, language="text")
st.info("👆 Prompt updated! Ab AI aapko exact Entry, Target aur Stop-loss numbers dega.")