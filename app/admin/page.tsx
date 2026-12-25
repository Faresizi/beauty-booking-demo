"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import {
  employees,
  getBookings,
  saveBookings,
  type Booking,
} from "../../lib/bookings";

const UPDATE_EVENT = "elora-bookings-updated";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(UPDATE_EVENT, callback);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(UPDATE_EVENT, callback);
  };
}

function getSnapshot() {
  return JSON.stringify(getBookings());
}

function getServerSnapshot() {
  return "[]";
}

function formatDate(date: string) {
  return date.split("-").reverse().join("/");
}

export default function AdminPage() {
  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const bookings: Booking[] = JSON.parse(snapshot);

  const [search, setSearch] = useState("");
  const [employeeFilter, setEmployeeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");

  const confirmed = bookings.filter(
    (booking) => booking.status === "confirmed"
  );

  const cancelled = bookings.filter(
    (booking) => booking.status === "cancelled"
  );

  const revenue = confirmed.reduce(
    (total, booking) => total + booking.price,
    0
  );

  const filteredBookings = bookings
    .filter((booking) => {
      const query = search.toLowerCase().trim();

      return (
        (employeeFilter === "all" ||
          booking.employee === employeeFilter) &&
        (statusFilter === "all" ||
          booking.status === statusFilter) &&
        (!dateFilter || booking.date === dateFilter) &&
        (!query ||
          booking.name.toLowerCase().includes(query) ||
          booking.phone.includes(query) ||
          booking.service.toLowerCase().includes(query))
      );
    })
    .sort((a, b) =>
      `${a.date} ${a.hour}`.localeCompare(
        `${b.date} ${b.hour}`
      )
    );

  function cancelBooking(id: string) {
    if (!window.confirm("Annuler ce rendez-vous ?")) {
      return;
    }

    const updated = getBookings().map((booking) =>
      booking.id === id
        ? { ...booking, status: "cancelled" as const }
        : booking
    );

    saveBookings(updated);
    window.dispatchEvent(new Event(UPDATE_EVENT));
  }

  const fieldClass =
    "block w-full min-w-0 max-w-full rounded-xl border border-[#e7c8d4] bg-white p-3 text-base sm:text-sm";

  const cardClass =
    "min-w-0 rounded-2xl border border-[#eacdd8] bg-white p-4 sm:p-5";

  return (
    <main className="min-h-screen w-full min-w-0 max-w-full bg-[#fdf2f6] text-[#38242d]">

      {/* HEADER */}
      <header className="border-b border-[#eacdd8] bg-white">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-5 sm:px-6">

          <div className="min-w-0">
            <h1 className="font-serif text-2xl sm:text-3xl">
              ÉLORA
            </h1>

            <p className="text-[10px] tracking-widest text-[#9a526e] sm:text-xs">
              ADMINISTRATION
            </p>
          </div>

          <Link
            href="/"
            className="shrink-0 rounded-xl bg-[#793f59] px-4 py-3 text-xs text-white sm:text-sm"
          >
            Voir le site
          </Link>

        </div>
      </header>

      <section className="mx-auto w-full min-w-0 max-w-7xl px-4 py-6 sm:px-6 sm:py-10">

        {/* TITRE */}
        <div className="mb-6 sm:mb-8">

          <h2 className="font-serif text-3xl sm:text-4xl">
            Tableau de bord
          </h2>

          <p className="mt-2 text-sm text-[#725360] sm:text-base">
            Gérez vos rendez-vous et votre activité.
          </p>

          <p className="mt-3 text-xs text-[#9a526e] sm:text-sm">
            Espace de démonstration — données fictives locales.
          </p>

        </div>

        {/* STATISTIQUES */}
        <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 lg:mb-10 lg:grid-cols-4">

          <div className={cardClass}>
            <p className="text-xs text-[#725360] sm:text-sm">
              Réservations
            </p>
            <p className="mt-3 text-2xl font-semibold sm:text-3xl">
              {bookings.length}
            </p>
          </div>

          <div className={cardClass}>
            <p className="text-xs text-[#725360] sm:text-sm">
              Confirmées
            </p>
            <p className="mt-3 text-2xl font-semibold text-green-700 sm:text-3xl">
              {confirmed.length}
            </p>
          </div>

          <div className={cardClass}>
            <p className="text-xs text-[#725360] sm:text-sm">
              Annulées
            </p>
            <p className="mt-3 text-2xl font-semibold text-red-600 sm:text-3xl">
              {cancelled.length}
            </p>
          </div>

          <div className={cardClass}>
            <p className="text-xs text-[#725360] sm:text-sm">
              Montant prévisionnel
            </p>
            <p className="mt-3 break-words text-xl font-semibold sm:text-2xl">
              {revenue.toLocaleString("fr-FR")} DA
            </p>
          </div>

        </div>

        {/* GESTION DES RENDEZ-VOUS */}
        <div className="w-full min-w-0 rounded-3xl border border-[#eacdd8] bg-white p-4 sm:p-6 lg:p-8">

          <h3 className="mb-5 font-serif text-xl sm:text-2xl">
            Gestion des rendez-vous
          </h3>

          {/* FILTRES */}
          <div className="mb-6 grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">

            <input
              aria-label="Rechercher une réservation"
              placeholder="Nom ou téléphone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={fieldClass}
            />

            <select
              aria-label="Filtrer par esthéticienne"
              value={employeeFilter}
              onChange={(e) => setEmployeeFilter(e.target.value)}
              className={fieldClass}
            >
              <option value="all">
                Toutes les esthéticiennes
              </option>

              {employees.map((employee) => (
                <option key={employee} value={employee}>
                  {employee}
                </option>
              ))}
            </select>

            <select
              aria-label="Filtrer par statut"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className={fieldClass}
            >
              <option value="all">Tous les statuts</option>
              <option value="confirmed">Confirmées</option>
              <option value="cancelled">Annulées</option>
            </select>

            <input
              aria-label="Filtrer par date"
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className={fieldClass}
            />

          </div>

          {filteredBookings.length === 0 ? (

            <div className="rounded-2xl bg-[#fdf2f6] px-4 py-12 text-center">

              <p className="font-medium">
                Aucun rendez-vous trouvé
              </p>

              <p className="mt-2 text-sm text-[#725360]">
                Les réservations correspondant aux filtres
                apparaîtront ici.
              </p>

            </div>

          ) : (

            <>
              {/* VERSION MOBILE ET TABLETTE */}
              <div className="grid min-w-0 gap-4 sm:grid-cols-2 xl:hidden">

                {filteredBookings.map((booking) => (

                  <article
                    key={booking.id}
                    className="min-w-0 rounded-2xl border border-[#eacdd8] bg-[#fff9fc] p-4"
                  >

                    <div className="flex flex-wrap items-start justify-between gap-2">

                      <div className="min-w-0">
                        <p className="break-words text-base font-semibold">
                          {booking.name}
                        </p>

                        <p className="break-words text-sm text-[#725360]">
                          {booking.phone}
                        </p>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          booking.status === "confirmed"
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {booking.status === "confirmed"
                          ? "Confirmée"
                          : "Annulée"}
                      </span>

                    </div>

                    <div className="my-4 border-t border-[#eacdd8]" />

                    <div className="space-y-3 text-sm">

                      <div>
                        <p className="text-xs text-[#725360]">
                          Prestation
                        </p>
                        <p className="break-words font-medium">
                          {booking.service} — {booking.duration} min
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-[#725360]">
                          Esthéticienne
                        </p>
                        <p className="font-medium">
                          {booking.employee}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-[#725360]">
                          Date et heure
                        </p>
                        <p className="font-medium">
                          {formatDate(booking.date)} à {booking.hour}
                        </p>
                      </div>

                    </div>

                    <div className="mt-4 border-t border-[#eacdd8] pt-4">
                      <p className="text-lg font-semibold text-[#793f59]">
                        {booking.price.toLocaleString("fr-FR")} DA
                      </p>
                    </div>

                    {booking.status === "confirmed" && (

                      <button
                        type="button"
                        onClick={() => cancelBooking(booking.id)}
                        className="mt-4 w-full rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 hover:bg-red-100"
                      >
                        Annuler le rendez-vous
                      </button>

                    )}

                  </article>

                ))}

              </div>

              {/* VERSION ORDINATEUR */}
              <div className="hidden w-full min-w-0 overflow-x-auto xl:block">

                <table className="w-full whitespace-nowrap text-left text-sm">

                  <thead className="bg-[#fae7ee] text-[#725360]">
                    <tr>
                      <th className="p-4">Cliente</th>
                      <th className="p-4">Prestation</th>
                      <th className="p-4">Esthéticienne</th>
                      <th className="p-4">Rendez-vous</th>
                      <th className="p-4">Montant</th>
                      <th className="p-4">Statut</th>
                      <th className="p-4">Action</th>
                    </tr>
                  </thead>

                  <tbody>

                    {filteredBookings.map((booking) => (

                      <tr
                        key={booking.id}
                        className="border-b border-[#eacdd8] hover:bg-[#fdf2f6]"
                      >

                        <td className="p-4">
                          <p className="font-medium">
                            {booking.name}
                          </p>
                          <p className="text-xs text-[#725360]">
                            {booking.phone}
                          </p>
                        </td>

                        <td className="p-4">
                          {booking.service}
                          <p className="text-xs text-[#725360]">
                            {booking.duration} min
                          </p>
                        </td>

                        <td className="p-4">
                          {booking.employee}
                        </td>

                        <td className="p-4">
                          {formatDate(booking.date)}
                          <p className="font-medium">
                            {booking.hour}
                          </p>
                        </td>

                        <td className="p-4 font-medium">
                          {booking.price.toLocaleString("fr-FR")} DA
                        </td>

                        <td className="p-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-medium ${
                              booking.status === "confirmed"
                                ? "bg-green-100 text-green-800"
                                : "bg-red-100 text-red-800"
                            }`}
                          >
                            {booking.status === "confirmed"
                              ? "Confirmée"
                              : "Annulée"}
                          </span>
                        </td>

                        <td className="p-4">

                          {booking.status === "confirmed" && (
                            <button
                              type="button"
                              onClick={() => cancelBooking(booking.id)}
                              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-100"
                            >
                              Annuler
                            </button>
                          )}

                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            </>

          )}

        </div>

      </section>

    </main>
  );
}