
export interface Message {
  id: number;
  text: string;
  sender: 'user' | 'ai';
  sources?: GroundingSource[];
}

export interface Location {
  latitude: number;
  longitude: number;
}

export interface GroundingSource {
    title: string;
    uri: string;
}

export enum QueryType {
    Map,
    Search,
    Chat
}
