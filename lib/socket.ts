type EventHandler = (data: any) => void;

class WebSocketManager {
  private ws: WebSocket | null = null;
  private listeners: Record<string, EventHandler[]> = {};
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private userId: number | null = null;
  private token: string | null = null;
  private isIntentionalDisconnect = false;

  private messageQueue: object[] = [];

  connect(userId: number, token: string) {
    this.userId = userId;
    this.token = token;
    this.isIntentionalDisconnect = false;
    
    if (this.ws) {
      this.ws.close();
    }

    const wsUrl = process.env.NEXT_PUBLIC_WS_URL;
    this.ws = new WebSocket(`${wsUrl}/ws/${userId}?token=${token}`);

    this.ws.onopen = () => {
      console.log('WebSocket connected');
      this.reconnectAttempts = 0; // Reset on success
      
      // Flush any queued messages
      while (this.messageQueue.length > 0) {
        const data = this.messageQueue.shift();
        if (data) {
          this.ws?.send(JSON.stringify(data));
        }
      }
    };

    this.ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        const type = data.type;
        if (type && this.listeners[type]) {
          this.listeners[type].forEach(callback => callback(data));
        }
      } catch (e) {
        console.error("Failed to parse websocket message", e);
      }
    };

    this.ws.onclose = () => {
      if (!this.isIntentionalDisconnect) {
        this.attemptReconnect();
      }
    };

    this.ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };
  }

  private attemptReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts && this.userId && this.token) {
      this.reconnectAttempts++;
      const timeout = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 10000); // Exponential backoff max 10s
      console.log(`WebSocket reconnecting in ${timeout}ms...`);
      setTimeout(() => {
        this.connect(this.userId!, this.token!);
      }, timeout);
    }
  }

  disconnect() {
    this.isIntentionalDisconnect = true;
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  send(data: object) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    } else {
      console.log("WebSocket is not open. Queueing message:", data);
      this.messageQueue.push(data);
    }
  }

  on(eventType: string, callback: EventHandler) {
    if (!this.listeners[eventType]) {
      this.listeners[eventType] = [];
    }
    this.listeners[eventType].push(callback);
  }

  off(eventType: string, callback: EventHandler) {
    if (!this.listeners[eventType]) return;
    this.listeners[eventType] = this.listeners[eventType].filter(cb => cb !== callback);
  }
}

export const socketManager = new WebSocketManager();
