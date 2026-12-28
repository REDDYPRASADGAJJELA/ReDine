
// ===============================
// FoodCategories.jsx
// ===============================

export default function FoodCategories() {
  const categories = [
    {
      icon: "🍚",
      title: "Rice Meals",
      description: "Freshly cooked rice and meal boxes.",
    },
    {
      icon: "🍎",
      title: "Fruits",
      description: "Fresh seasonal fruits ready to share.",
    },
    {
      icon: "🥦",
      title: "Vegetables",
      description: "Nutritious vegetables and healthy food.",
    },
    {
      icon: "🍞",
      title: "Bakery",
      description: "Bread, buns, cakes and baked items.",
    },
    {
      icon: "🥤",
      title: "Beverages",
      description: "Milk, juice and other healthy drinks.",
    },
    {
      icon: "🍱",
      title: "Packed Food",
      description: "Packed meals with proper expiry dates.",
    },
  ];

  return (
    <section className="py-16 bg-green-50">
      <div className="max-w-7xl mx-auto px-6">

        {/* Heading */}
        <div className="text-center mb-12">

          <h2 className="text-3xl md:text-3xl font-bold text-gray-900">
            Food Categories
          </h2>

          <p className="mt-3 text-gray-600 text-base">
            Donate different types of fresh and safe food through ReDine.
          </p>

        </div>

        {/* Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">

          {categories.map((item, index) => (

            <div
              key={index}
              className="
                bg-white
                border
                border-green-100
                rounded-xl
                p-5
                shadow-md
                hover:shadow-xl
                hover:-translate-y-2
                transition-all
                duration-300
                text-center
              "
            >

              <div className="text-4xl mb-4">
                {item.icon}
              </div>

              <h3 className="text-base font-semibold text-gray-800">
                {item.title}
              </h3>

              <p className="mt-2 text-sm text-gray-600 leading-6">
                {item.description}
              </p>

            </div>

          ))}

        </div>

      </div>
    </section>
  );
}
