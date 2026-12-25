"use client";
import {
  FaPhoneAlt,
  FaWhatsapp,
  FaInstagram,
  FaMapMarkerAlt,
} from "react-icons/fa";
import Image from "next/image";
import {
  useState,
  useEffect,
  startTransition,
  type FormEvent,
} from "react";

import {
  employees,
  isAvailable,
  availableEmployees,
  createBooking,
  type Booking,
} from "../lib/bookings";

const services = [
  { name: "Soin du visage", price: 3500, duration: 60 },
  { name: "Brushing", price: 1500, duration: 30 },
  { name: "Manucure", price: 2000, duration: 45 },
  { name: "Massage relaxant", price: 4500, duration: 60 },
];

const hours = [
  "09:00",
  "10:00",
  "11:30",
  "13:00",
  "14:30",
  "16:00",
];

function getToday() {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function Home() {
  const [service, setService] = useState(0);
  const [employee, setEmployee] = useState("Sans préférence");
  const [date, setDate] = useState("");
  const [minDate, setMinDate] = useState("");
  const [hour, setHour] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [confirmed, setConfirmed] = useState<Booking | null>(null);
  const [error, setError] = useState("");
  const [, refresh] = useState(0);

  const selectedService = services[service];

  useEffect(() => {
    const updateDate = () => {
      startTransition(() => {
        setMinDate(getToday());
      });
    };

    updateDate();

    const interval = window.setInterval(updateDate, 60000);

    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const update = () => refresh((value) => value + 1);

    window.addEventListener("storage", update);
    window.addEventListener("elora-bookings-updated", update);

    return () => {
      window.removeEventListener("storage", update);
      window.removeEventListener("elora-bookings-updated", update);
    };
  }, []);

  function resetSelection() {
    setHour("");
    setError("");
  }

  function checkAvailability(time: string) {
    if (!date || !minDate || date < minDate) return false;

    if (employee === "Sans préférence") {
      return (
        availableEmployees(
          date,
          time,
          selectedService.duration
        ).length > 0
      );
    }

    return isAvailable(
      employee,
      date,
      time,
      selectedService.duration
    );
  }

  function reserve(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (!date || !hour || !name.trim() || !phone.trim()) {
      setError("Veuillez compléter tous les champs.");
      return;
    }

    if (date < getToday()) {
      setError("Veuillez sélectionner une date valide.");
      return;
    }

    try {
      const booking = createBooking({
        name: name.trim(),
        phone: phone.trim(),
        service: selectedService.name,
        price: selectedService.price,
        duration: selectedService.duration,
        employee,
        date,
        hour,
      });

      if (!booking) {
        setError("Ce créneau n'est plus disponible.");
        setHour("");
        return;
      }

      setConfirmed(booking);

    } catch {
      setError("Impossible d'enregistrer la réservation.");
    }
  }

  return (
    <main className="min-h-screen w-full min-w-0 bg-[#fdf2f6] text-[#38242d]">

      {/* NAVIGATION */}
      {/* BARRE DE CONTACT */}
<div className="bg-[#793f59] px-3 py-3 text-white">
  <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-7 gap-y-3 text-xs sm:text-sm">

    <a href="#contact" className="flex items-center gap-2 hover:opacity-75">
      <FaPhoneAlt size={14} />
      Téléphone
    </a>

    <a href="#contact" className="flex items-center gap-2 hover:opacity-75">
      <FaWhatsapp size={19} />
      WhatsApp
    </a>

    <a href="#contact" className="flex items-center gap-2 hover:opacity-75">
      <FaInstagram size={18} />
      Instagram
    </a>

    <a href="#contact" className="flex items-center gap-2 hover:opacity-75">
      <FaMapMarkerAlt size={15} />
      Alger
    </a>

  </div>
</div>
      <header className="border-b border-[#eacdd8] bg-[#fff9fc]">
        <nav className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-5 sm:px-6">

          <a href="#" className="min-w-0">
            <p className="font-serif text-3xl tracking-wide">
              ÉLORA
            </p>

            <p className="text-[10px] tracking-[0.2em] text-[#9a526e]">
              MAISON DE BEAUTÉ
            </p>
          </a>

          <div className="hidden items-center gap-8 text-sm md:flex">
            <a href="#">Accueil</a>
            <a href="#prestations">Nos prestations</a>
          </div>

          <a
            href="#reservation"
            className="shrink-0 rounded-full bg-[#793f59] px-5 py-3 text-sm text-white transition hover:bg-[#623349]"
          >
            Réserver
          </a>

        </nav>
      </header>

      {/* GRANDE PHOTO D'ACCUEIL */}
      <section className="relative isolate flex min-h-[65svh] items-center justify-center overflow-hidden md:min-h-[75svh]">

        <Image
          src="/images/elora-hero.png"
          alt="Intérieur de Maison Élora"
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover object-center"
        />

        {/* Voile sombre pour la lisibilité */}
        <div className="absolute inset-0 -z-10 bg-[#38242d]/55" />

        <div className="mx-auto max-w-4xl px-6 py-16 text-center text-white">

          <p className="mb-6 text-xs tracking-[0.3em] sm:text-sm">
            BEAUTÉ & BIEN-ÊTRE
          </p>

          <h1 className="font-serif text-5xl leading-tight sm:text-6xl lg:text-8xl">
            Votre beauté.
            <br />
            Votre moment.
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-white/90 sm:text-lg">
            Offrez-vous un moment de détente dans un espace
            dédié à votre beauté et à votre bien-être.
          </p>

          <a
            href="#reservation"
            className="mt-9 inline-block rounded-full bg-[#793f59] px-8 py-4 text-sm font-medium text-white transition hover:bg-[#623349] sm:text-base"
          >
            Prendre rendez-vous
          </a>

        </div>
      </section>

      {/* PRÉSENTATION */}
      <section className="mx-auto max-w-3xl px-6 py-14 text-center sm:py-20">

        <h2 className="font-serif text-3xl sm:text-5xl">
          Bienvenue chez Élora
        </h2>

        <p className="mt-5 leading-relaxed text-[#725360] sm:text-lg">
          Découvrez un univers de douceur et d&apos;élégance.
          Des prestations soigneusement sélectionnées pour
          prendre soin de vous.
        </p>

      </section>

      {/* PRESTATIONS */}
      <section
        id="prestations"
        className="scroll-mt-6 bg-[#fae7ee] px-4 py-14 sm:px-6 sm:py-20"
      >

        <div className="mx-auto max-w-6xl">

          <h2 className="mb-10 text-center font-serif text-3xl sm:text-4xl">
            Nos prestations
          </h2>

          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">

            {services.map((item, index) => (

              <a
                key={item.name}
                href="#reservation"
                onClick={() => {
                  setService(index);
                  setConfirmed(null);
                  resetSelection();
                }}
                className={`min-w-0 rounded-2xl border p-4 transition sm:p-6 ${
                  service === index
                    ? "border-[#c47d98] bg-[#f5dce5]"
                    : "border-[#eacdd8] bg-white hover:border-[#c47d98]"
                }`}
              >

                <h3 className="font-serif text-lg sm:text-xl">
                  {item.name}
                </h3>

                <p className="mt-3 text-sm text-[#725360]">
                  {item.duration} min
                </p>

                <p className="mt-2 font-semibold text-[#793f59]">
                  {item.price.toLocaleString("fr-FR")} DA
                </p>

                <p className="mt-5 text-xs font-medium text-[#793f59]">
                  Réserver →
                </p>

              </a>

            ))}

          </div>

        </div>
      </section>

      {/* RÉSERVATION */}
      <section
        id="reservation"
        className="scroll-mt-6 px-4 py-14 sm:px-6 sm:py-20"
      >

        <div className="mx-auto mb-8 max-w-2xl text-center">

          <h2 className="font-serif text-3xl sm:text-4xl">
            Réserver votre rendez-vous
          </h2>

          <p className="mt-3 text-sm text-[#725360] sm:text-base">
            Sans inscription, directement en ligne.
          </p>

        </div>

        <div className="mx-auto w-full min-w-0 max-w-2xl rounded-3xl border border-[#eacdd8] bg-white p-5 shadow-sm sm:p-9">

          {confirmed ? (

            <div className="rounded-2xl bg-green-50 p-5 text-green-900">

              <h3 className="text-2xl font-semibold">
                Rendez-vous confirmé !
              </h3>

              <p className="mt-4">
                Merci, {confirmed.name}.
              </p>

              <div className="mt-5 space-y-2 text-sm sm:text-base">
                <p>Prestation : {confirmed.service}</p>
                <p>Esthéticienne : {confirmed.employee}</p>
                <p>Date : {confirmed.date.split("-").reverse().join("/")}</p>
                <p>Heure : {confirmed.hour}</p>
                <p>Durée : {confirmed.duration} min</p>
                <p>Prix : {confirmed.price} DA</p>
              </div>

              <p className="mt-5 text-sm">
                Ceci est un rendez-vous fictif de démonstration.
              </p>

              <button
                type="button"
                onClick={() => {
                  setConfirmed(null);
                  setHour("");
                  setName("");
                  setPhone("");
                }}
                className="mt-6 w-full rounded-xl bg-green-800 py-3 text-white"
              >
                Nouvelle réservation
              </button>

            </div>

          ) : (

            <form onSubmit={reserve} className="space-y-5">

              {/* PRESTATION ET ESTHÉTICIENNE */}
              <div className="grid min-w-0 gap-5 sm:grid-cols-2">

                <label className="block min-w-0 text-sm font-medium">
                  Prestation

                  <select
                    value={service}
                    onChange={(e) => {
                      setService(Number(e.target.value));
                      resetSelection();
                    }}
                    className="mt-2 block w-full min-w-0 rounded-xl border border-[#e7c8d4] bg-white p-3 text-base"
                  >
                    {services.map((item, index) => (
                      <option key={item.name} value={index}>
                        {item.name} - {item.price} DA
                      </option>
                    ))}
                  </select>

                </label>

                <label className="block min-w-0 text-sm font-medium">
                  Esthéticienne

                  <select
                    value={employee}
                    onChange={(e) => {
                      setEmployee(e.target.value);
                      resetSelection();
                    }}
                    className="mt-2 block w-full min-w-0 rounded-xl border border-[#e7c8d4] bg-white p-3 text-base"
                  >
                    <option>Sans préférence</option>

                    {employees.map((person) => (
                      <option key={person}>{person}</option>
                    ))}
                  </select>

                </label>

              </div>

              {/* DATE */}
              <label className="block min-w-0 text-sm font-medium">
                Date du rendez-vous

                <input
                  required
                  type="date"
                  min={minDate || undefined}
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    resetSelection();
                  }}
                  className="mt-2 block w-full min-w-0 max-w-full rounded-xl border border-[#e7c8d4] p-3 text-base"
                />

              </label>

              {/* CRÉNEAUX */}
              <div>

                <p className="mb-3 text-sm font-medium">
                  Créneaux disponibles
                </p>

                {!date && (
                  <p className="mb-3 text-xs text-[#725360]">
                    Sélectionnez d&apos;abord une date.
                  </p>
                )}

                <div className="grid grid-cols-3 gap-2">

                  {hours.map((time) => {
                    const available = checkAvailability(time);

                    return (

                      <button
                        type="button"
                        key={time}
                        disabled={!available}
                        aria-pressed={hour === time}
                        onClick={() => {
                          setHour(time);
                          setError("");
                        }}
                        className={`rounded-xl border py-3 text-sm transition ${
                          !available
                            ? "cursor-not-allowed border-gray-200 bg-gray-100 text-gray-400 line-through"
                            : hour === time
                              ? "border-[#793f59] bg-[#793f59] text-white"
                              : "border-[#e7c8d4] hover:bg-[#fdf2f6]"
                        }`}
                      >
                        {time}
                      </button>

                    );
                  })}

                </div>

              </div>

              {/* COORDONNÉES */}
              <div className="grid min-w-0 gap-5 sm:grid-cols-2">

                <label className="block min-w-0 text-sm font-medium">
                  Nom complet

                  <input
                    required
                    placeholder="Nom fictif"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-2 block w-full min-w-0 rounded-xl border border-[#e7c8d4] p-3 text-base"
                  />

                </label>

                <label className="block min-w-0 text-sm font-medium">
                  Téléphone

                  <input
                    required
                    type="tel"
                    placeholder="Numéro fictif"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="mt-2 block w-full min-w-0 rounded-xl border border-[#e7c8d4] p-3 text-base"
                  />

                </label>

              </div>

              {/* TOTAL */}
              <div className="flex justify-between border-t border-[#eacdd8] pt-5">

                <span>Total</span>

                <strong className="text-[#793f59]">
                  {selectedService.price.toLocaleString("fr-FR")} DA
                </strong>

              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={
                  !date ||
                  !hour ||
                  !checkAvailability(hour) ||
                  !name.trim() ||
                  !phone.trim()
                }
                className="w-full rounded-xl bg-[#793f59] py-4 font-medium text-white transition hover:bg-[#623349] disabled:opacity-50"
              >
                Confirmer mon rendez-vous
              </button>

            </form>

          )}

          <p className="mt-5 text-center text-xs text-[#725360]">
            Site de démonstration. Utilisez des informations fictives.
          </p>

        </div>

      </section>

      {/* FOOTER */}
      {/* CONTACT */}
{/* CONTACT */}
<section
  id="contact"
  className="scroll-mt-6 bg-[#fff9fc] px-4 py-16 sm:px-6"
>
  <div className="mx-auto max-w-6xl text-center">

    <h2 className="font-serif text-3xl sm:text-4xl">
      Contactez-nous
    </h2>

    <p className="mt-4 text-[#725360]">
      Une question ? Nous sommes à votre écoute.
    </p>

    <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">

      {[
        {
          icon: FaPhoneAlt,
          title: "Téléphone",
          text: "Appel direct",
        },
        {
          icon: FaWhatsapp,
          title: "WhatsApp",
          text: "Discutez avec nous",
        },
        {
          icon: FaInstagram,
          title: "Instagram",
          text: "Découvrez notre travail",
        },
        {
          icon: FaMapMarkerAlt,
          title: "Localisation",
          text: "Alger, Algérie",
        },
      ].map((item) => (

        <div
          key={item.title}
          className="min-w-0 rounded-2xl border border-[#eacdd8] bg-white p-5 transition hover:shadow-md"
        >

          <item.icon
            size={32}
            className="mx-auto text-[#793f59]"
          />

          <h3 className="mt-4 font-semibold text-[#793f59]">
            {item.title}
          </h3>

          <p className="mt-2 text-sm text-[#725360]">
            {item.text}
          </p>

        </div>

      ))}

    </div>

    <p className="mt-6 text-xs text-[#725360]">
      Coordonnées de démonstration — aucun établissement réel.
    </p>

  </div>
</section>
      <footer className="border-t border-[#eacdd8] bg-[#fae7ee] px-6 py-10 text-center">

        <p className="font-serif text-3xl tracking-wide">
          ÉLORA
        </p>

        <p className="mt-2 text-xs tracking-widest text-[#9a526e]">
          MAISON DE BEAUTÉ
        </p>

        <p className="mt-6 text-xs text-[#725360]">
          Institut fictif — Site de démonstration.
        </p>

      </footer>

    </main>
  );
}