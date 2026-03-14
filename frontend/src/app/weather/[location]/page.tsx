import { redirect } from "next/navigation";

export default function WeatherRedirect({ params }: { params: { location: string } }) {
  // Redirect to the main dashboard with the location as a query param or handle it in the component
  // For this architecture, we'll redirect to the home page with ?q=location
  redirect(`/?q=${params.location}`);
}
