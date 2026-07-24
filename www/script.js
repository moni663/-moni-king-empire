// MONI KING EMPIRE

window.addEventListener("load", () => {

    if (typeof TradingView !== "undefined") {

        new TradingView.widget({

            "autosize": true,

            "symbol": "OANDA:XAUUSD",

            "interval": "30",

            "timezone": "Etc/UTC",

            "theme": "dark",

            "style": "1",

            "locale": "en",

            "toolbar_bg": "#111",

            "enable_publishing": false,

            "container_id": "tradingview_chart"

        });

    }

});

// Mini TradingView widget for hero trade panel
window.addEventListener('load', () => {
    if (typeof TradingView !== 'undefined' && document.getElementById('mini_tradingview')) {
        new TradingView.widget({
            "width": "100%",
            "height": 280,
            "symbol": "OANDA:EURUSD",
            "interval": "5",
            "timezone": "Etc/UTC",
            "theme": "dark",
            "style": "1",
            "locale": "en",
            "toolbar_bg": "#111",
            "enable_publishing": false,
            "hide_legend": true,
            "container_id": "mini_tradingview"
        });
    }
});