import { serveFile } from "jsr:@std/http/file-server";

// Set your verify token - this should match what you set in Facebook App Dashboard
const VERIFY_TOKEN = "your_verify_token_here";

Deno.serve(async (req: Request) => {
  const url = new URL(req.url);
  
  // Handle GET request for webhook verification
  if (req.method === "GET" && url.pathname === "/webhook") {
    const mode = url.searchParams.get("hub.mode");
    const token = url.searchParams.get("hub.verify_token");
    const challenge = url.searchParams.get("hub.challenge");
    
    // Verify the token matches
    if (mode === "subscribe" && token === VERIFY_TOKEN) {
      console.log("Webhook verified successfully!");
      return new Response(challenge, { status: 200 });
    } else {
      console.error("Webhook verification failed!");
      return new Response("Forbidden", { status: 403 });
    }
  }
  
  // Handle POST request for webhook events
  if (req.method === "POST" && url.pathname === "/webhook") {
    try {
      const body = await req.json();
      
      // Log the entire webhook payload
      console.log("Webhook POST received:");
      console.log(JSON.stringify(body, null, 2));
      
      // Send 200 OK response to acknowledge receipt
      return new Response(JSON.stringify({ status: "received" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    } catch (error) {
      console.error("Error processing webhook:", error);
      return new Response("Internal Server Error", { status: 500 });
    }
  }
  
  // Serve index.html for other requests
  return serveFile(req, "./index.html");
});
