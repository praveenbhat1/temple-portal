"use client";
import PageHeader from "@/components/PageHeader";
import { useEffect, useState } from "react";
import { subscribeAnnouncements, Announcement } from "@/lib/firestore";
import AnnouncementCard from "@/components/AnnouncementCard";

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Live: a new announcement shows up for anyone with this page open.
    return subscribeAnnouncements((data) => {
      setAnnouncements(data);
      setLoading(false);
    });
  }, []);


  return (
    <div className="bg-cream pt-28 md:pt-32 pb-16 md:pb-24 min-h-screen">
      {/* Header */}
      <PageHeader kn="ಪ್ರಕಟಣೆಗಳು" title="Notices and news">
        Events, special pooja timings and news from the temple.
      </PageHeader>

      <div className="max-w-4xl mx-auto px-4 md:px-6">
        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:gap-8">
            {Array(3).fill(0).map((_, i) => (
              <div key={i} className="bg-white/50 animate-pulse rounded-2xl h-48 border border-saffron-100/50" />
            ))}
          </div>
        ) : announcements.length === 0 ? (
          <div className="text-center py-20 bg-white border border-saffron-100 rounded-2xl md:rounded-2xl">
            <img src="/ganapathi-logo-sm.jpg" alt="Ganesh" className="mx-auto mb-4 opacity-20 w-12 h-12" />
            <p className="font-serif text-lg md:text-xl text-gray-400">All is peaceful. No new notices.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:gap-8">
            {announcements.map((a, i) => (
              <AnnouncementCard 
                key={a.id} 
                announcement={a} 
                isLatest={i === 0} 
              />
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
