export interface ReceiveMessage {
  type: 'fire' | 'quit' | 'info'
  data?: any
}

export interface SendMessage {
  type: 'match' | 'fireRes' | 'fire' | 'quit' | 'info'
  data?: any
}