
import { useContext, useEffect } from "react";
import ReceiverLayout from "./ReceiverLayout";
import FoodCard from "./FoodCard";
import { DonationContext } from "../../context/DonationContext";
import { getAllDonations } from "../../services/donationService";

export default function AvailableFood() {
  const { donations, setDonations } = useContext(DonationContext);

  useEffect(() => {
    fetchDonations();
  }, []);

  const fetchDonations = async () => {
    try {
      const data = await getAllDonations();

      console.log("Donations API Response:", data);

      if (!Array.isArray(data)) {
        console.error("Expected an array but received:", data);
        setDonations([]);
        return;
      }

      const available = data.filter(
        (donation) => donation.status === "Available"
      );

      console.log("Available Donations:", available);

      setDonations(available);
    } catch (error) {
      console.error("Error fetching donations:", error);
    }
  };

  return (
    <ReceiverLayout>
      <h1 className="text-2xl font-bold mb-8">
        Available Food
      </h1>

      {donations.length === 0 ? (
        <p className="text-gray-500 text-sm">
          No Food Available
        </p>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {donations.map((donation) => (
            <FoodCard
              key={donation.id}
              donation={donation}
            />
          ))}
        </div>
      )}
    </ReceiverLayout>
  );
}
