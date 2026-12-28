import { createContext, useState } from "react";

export const DonationContext = createContext();

export function DonationProvider({ children }) {
  const [donations, setDonations] = useState([]);

  const addDonation = (donation) => {
    setDonations((prev) => [...prev, donation]);
  };

  const deleteDonation = (id) => {
    setDonations((prev) =>
      prev.filter((donation) => donation.id !== id)
    );
  };

  const updateDonation = (updatedDonation) => {
    setDonations((prev) =>
      prev.map((donation) =>
        donation.id === updatedDonation.id
          ? updatedDonation
          : donation
      )
    );
  };

  return (
    <DonationContext.Provider
      value={{
        donations,
        setDonations,
        addDonation,
        deleteDonation,
        updateDonation,
      }}
    >
      {children}
    </DonationContext.Provider>
  );
}