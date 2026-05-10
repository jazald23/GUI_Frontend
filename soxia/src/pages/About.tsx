import React from "react";
import Navbar from "@/components/Navbar";
import { User } from "lucide-react";

import joshImg from "@/assets/team/aldrin.jpg";
import cmImg from "@/assets/team/mark.jpg";
import mjImg from "@/assets/team/marc.jpg";
import hassururImg from "@/assets/team/eixer.jpg";
import windelImg from "@/assets/team/john.jpg";

const TEAM = [
  { id: 1, name: "MJ Lopez",   role: "Frontend",              photo: joshImg },
  { id: 2, name: "Luxes",   role: "Backend",       photo: cmImg },
  { id: 3, name: "Mr.Hassuru",      role: "Ui/UX designer",           photo: mjImg },
  { id: 4, name: "Soprono",   role: "CLI",              photo: hassururImg },
  { id: 5, name: "Frank Miano",  role: "VB",   photo: windelImg },
];

export default function About() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-12">
        <h1
          className="text-6xl font-black tracking-tighter text-foreground mb-1 leading-none"
          style={{ fontWeight: 900, letterSpacing: "-0.03em" }}
          data-testid="text-about-title"
        >
          ABOUT SOXIA
        </h1>
        <p className="text-sm italic text-muted-foreground mb-10" data-testid="text-about-subtitle">
          And The Team Behind it
        </p>
        <section className="mb-8">
          <h2 className="text-base font-semibold text-foreground mb-3" data-testid="text-what-is-title">
            What is SOXIA?
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed" data-testid="text-what-is-body">
            SOXIA is a community-driven business discovery platform that connects local entrepreneurs and service providers with the people who need them. Whether you're looking for a neighborhood coffee shop, a freelance designer, or a trusted repair service, SOXIA makes finding and featuring businesses simple, fast, and accessible for everyone. We believe great businesses deserve to be found — and great customers deserve easy access to them.
          </p>
        </section>
        <section className="mb-10">
          <h2 className="text-base font-semibold text-foreground mb-3" data-testid="text-goal-title">
            What is SOXIA's goal?
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed" data-testid="text-goal-body">
            Our goal is to build a trusted, searchable directory where business owners can register their presence and users can explore services in their area with confidence. We aim to lower the barrier to discovery for small and medium businesses, foster local economic growth, and create a platform where every listing is meaningful, up-to-date, and easy to find. SOXIA is built on the belief that community connections drive real value for everyone involved.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-foreground mb-5" data-testid="text-team-title">
            The Team:
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-6">
            {TEAM.map((member) => (
              <div
                key={member.id}
                data-testid={`card-team-${member.id}`}
                className="flex items-center gap-3"
              >
                <div className="w-10 h-10 rounded-full bg-muted overflow-hidden shrink-0">
                  {member.photo ? (
                    <img
                      src={member.photo}
                      alt={member.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <User size={16} className="text-muted-foreground" />
                    </div>
                  )}
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground" data-testid={`text-member-name-${member.id}`}>
                    {member.name}
                  </p>
                  <p className="text-xs text-muted-foreground" data-testid={`text-member-role-${member.id}`}>
                    {member.role}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );}