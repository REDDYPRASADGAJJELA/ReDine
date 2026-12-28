
import ReceiverSidebar from "./ReceiverSidebar";
import Topbar from "../dashboard/Topbar";

export default function ReceiverLayout({ children }) {
  return (
    <div className="bg-gray-100 min-h-screen">
      {/* Sidebar */}
      <ReceiverSidebar />

      {/* Main Content */}
      <div className="ml-64 min-h-screen flex flex-col">
        {/* Topbar */}
        <Topbar
          title="Welcome Back 👋"
          subtitle="Find and request available food near you."
          compactProfile
        />

        {/* Page Content */}
        <main className="flex-1 p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
