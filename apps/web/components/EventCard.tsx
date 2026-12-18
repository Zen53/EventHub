import MyEventCard, {
  type MyEventCardEvent,
} from "@/components/MyEventCard";

export default function EventCard({ event }: { event: MyEventCardEvent }) {
  return <MyEventCard event={event} />;
}
