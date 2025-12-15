#!/bin/bash
# Webhook testing utility
# Requires WEBHOOK_ID and WEBHOOK_TOKEN environment variables

if [ -z "$WEBHOOK_ID" ] || [ -z "$WEBHOOK_TOKEN" ]; then
    echo "❌ Error: WEBHOOK_ID and WEBHOOK_TOKEN not set"
    echo "   Set them from .env.webhook or environment"
    exit 1
fi

WEBHOOK_URL="https://discordapp.com/api/webhooks/${WEBHOOK_ID}/${WEBHOOK_TOKEN}"

echo "🔗 Testing webhook: ${WEBHOOK_URL:0:50}..."

# Test 1: Simple message
echo ""
echo "Test 1: Simple message"
curl -s -X POST \
  -H "Content-Type: application/json" \
  -d '{"content":"✅ Webhook test message","username":"AI-Tinkerers-Bot"}' \
  "$WEBHOOK_URL" > /dev/null
echo "  ✅ Sent"

# Test 2: Embed message
echo ""
echo "Test 2: Embed message"
curl -s -X POST \
  -H "Content-Type: application/json" \
  -d '{
    "username": "AI-Tinkerers-Bot",
    "embeds": [{
      "title": "🤖 Bot Integration Complete",
      "description": "Webhook is operational and ready for messages",
      "color": 3447003,
      "fields": [
        {"name": "Status", "value": "✅ Active", "inline": true},
        {"name": "Channel", "value": "#bot-commands", "inline": true}
      ]
    }]
  }' \
  "$WEBHOOK_URL" > /dev/null
echo "  ✅ Sent"

echo ""
echo "✅ Webhook tests complete - check #bot-commands channel"
