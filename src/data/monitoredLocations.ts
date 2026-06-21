export interface LocationConfig {
  id: string;
  name: string;
  lat: number;
  lng: number;
}

export const monitoredLocations: LocationConfig[] = [
  { id: "delhi", name: "Delhi (NCR)", lat: 28.6139, lng: 77.2090 },
  { id: "mumbai", name: "Mumbai", lat: 19.0760, lng: 72.8777 },
  { id: "bengaluru", name: "Bengaluru", lat: 12.9716, lng: 77.5946 },
  { id: "kolkata", name: "Kolkata", lat: 22.5726, lng: 88.3639 },
  { id: "chennai", name: "Chennai", lat: 13.0827, lng: 80.2707 },
  { id: "jaipur", name: "Jaipur", lat: 26.9124, lng: 75.7873 },
  { id: "ahmedabad", name: "Ahmedabad", lat: 23.0225, lng: 72.5714 },
  { id: "lucknow", name: "Lucknow", lat: 26.8467, lng: 80.9462 },
  { id: "patna", name: "Patna", lat: 25.5941, lng: 85.1376 },
  { id: "hyderabad", name: "Hyderabad", lat: 17.3850, lng: 78.4867 }
];
