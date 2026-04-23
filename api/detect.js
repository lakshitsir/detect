export default async function handler(req, res) {
  // Allow only GET
  if (req.method !== "GET") {
    return res.status(405).json({
      status: "error",
      message: "Only GET method allowed",
      dev: "Lakshit-API-v2"
    });
  }

  try {
    const { source, type } = req.query;

    // Validation
    if (!source || !type) {
      return res.status(400).json({
        status: "error",
        message: "Missing query params: source, type",
        dev: "Lakshit-API-v2"
      });
    }

    // Call external API
    const apiRes = await fetch("https://viscodev.x10.mx/v2w/api.php", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ source, type })
    });

    if (!apiRes.ok) {
      return res.status(502).json({
        status: "error",
        message: "Upstream API failed",
        dev: "Lakshit-API-v2"
      });
    }

    const data = await apiRes.json();

    // 🔥 Arabic → English mapping
    const translateClassification = (text) => {
      if (!text) return "unknown";

      const map = {
        "غير لائق": "Explicit Content",
        "آمن": "Safe",
        "مشبوه": "Suspicious"
      };

      return map[text] || text;
    };

    const translateAction = (text) => {
      if (!text) return "none";

      const map = {
        "حظر": "Block",
        "سماح": "Allow"
      };

      return map[text] || text;
    };

    // Final clean response
    const result = {
      status: data.status || "unknown",
      is_explicit: data.is_explicit ?? false,
      risk_percentage: data.risk_percentage ?? 0,

      details: {
        final_classification: translateClassification(
          data?.details?.final_classification
        ),
        confidence: data?.details?.confidence ?? 0
      },

      action_recommendation: translateAction(
        data.action_recommendation
      ),

      dev: {
        author: "Lakshit",
        version: "v2",
        method: "GET",
        proxy: true,
        timestamp: new Date().toISOString()
      }
    };

    return res.status(200).json(result);

  } catch (err) {
    return res.status(500).json({
      status: "error",
      message: "Internal server error",
      error: err.message,
      dev: "Lakshit-API-v2"
    });
  }
}
