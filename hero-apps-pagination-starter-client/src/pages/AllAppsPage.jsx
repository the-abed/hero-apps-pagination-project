import { DiVisualstudio } from "react-icons/di";
import AppCard from "../ui/AppCard";
import { useEffect, useState } from "react";

const AllAppsPage = () => {
  // Store the apps for the current page
  const [apps, setApps] = useState([]);

  // Total apps in the database
  const [totalApps, setTotalApps] = useState(0);

  // Total number of pages
  const [totalPage, setTotalPage] = useState(0);

  // Current active page (starts from 0 → page 1)
  const [currentPage, setCurrentPage] = useState(0);

  // Sorting field (example: size, downloads, rating)
  const [sort, setSort] = useState("size");

  // Sorting order (asc or desc)
  const [order, setOrder] = useState("");

  // Search text for searching apps
  const [searchText, setSearchText] = useState("");

  // How many items to show per page
  const limit = 10;

  // Load apps whenever page, sort, order, or search changes
  useEffect(() => {
    fetch(
      `http://localhost:5000/apps?limit=${limit}&skip=${
        currentPage * limit
      }&sort=${sort}&order=${order}&search=${searchText}`
    )
      .then((res) => res.json())
      .then((data) => {
        // Save the current page apps
        setApps(data.apps);

        // Total apps from database
        setTotalApps(data.total);

        // Calculate how many pages needed
        const page = Math.ceil(data.total / limit);

        // Save total pages
        setTotalPage(page);
      });
  }, [currentPage, order, sort, searchText]); // Runs again when these change

  // Handle dropdown select for sorting (example: "size-desc")
  const handleSelect = (e) => {
    const sortText = e.target.value;

    // Sort text looks like: "size-desc"
    // Split into ["size", "desc"]
    setSort(sortText.split("-")[0]);  // field
    setOrder(sortText.split("-")[1]); // order
  };

  // Handle search input
  const handleSearch = (e) => {
    setSearchText(e.target.value);

    // Whenever search changes, go back to first page
    setCurrentPage(0);
  };

  return (
    <div>
      <title>All Apps | Hero Apps</title>

      {/* Header Section */}
      <div className="py-16">
        <h2 className="text-4xl font-bold text-center text-primary flex justify-center gap-3">
          Our All Applications
          <DiVisualstudio size={48} className="text-secondary" />
        </h2>
        <p className="text-center text-gray-400">
          Explore All Apps on the Market developed by us. We code for Millions
        </p>
      </div>

      {/* Search bar + sorting + count */}
      <div className="w-11/12 mx-auto flex flex-col-reverse lg:flex-row gap-5 items-start justify-between lg:items-end mt-10">

        {/* Show total apps count */}
        <div>
          <h2 className="text-lg underline font-bold">
            ({totalApps}) Apps Found
          </h2>
        </div>

        {/* Search Box */}
        <form>
          <label className="input max-w-[300px] w-[300px] input-secondary">
            <svg
              className="h-[1em] opacity-50"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
            >
              <g
                strokeLinejoin="round"
                strokeLinecap="round"
                strokeWidth="2.5"
                fill="none"
                stroke="currentColor"
              >
                <circle cx="11" cy="11" r="8"></circle>
                <path d="m21 21-4.3-4.3"></path>
              </g>
            </svg>
            <input
              onChange={handleSearch}
              type="search"
              placeholder="Search Apps"
            />
          </label>
        </form>

        {/* Sorting Dropdown */}
        <div>
          <select onChange={handleSelect} className="select bg-white">
            <option selected disabled={true}>
              Sort by (Rating / Size / Downloads)
            </option>
            <option value={"rating-desc"}>Ratings : High → Low</option>
            <option value={"rating-asc"}>Ratings : Low → High</option>
            <option value={"size-desc"}>Size : High → Low</option>
            <option value={"size-asc"}>Size : Low → High</option>
            <option value={"downloads-desc"}>Downloads : High → Low</option>
            <option value={"downloads-asc"}>Downloads : Low → High</option>
          </select>
        </div>
      </div>

      {/* Apps Grid */}
      <div className="w-11/12 mx-auto grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 my-10 gap-5">
        {apps.length === 0 ? (
          // When no apps are found
          <div className="col-span-full text-center py-10 space-y-10">
            <h2 className="text-6xl font-semibold opacity-60">
              No Apps Found
            </h2>
            <button className="btn btn-primary">Show All Apps</button>
          </div>
        ) : (
          // Show each app inside AppCard
          apps.map((app) => <AppCard key={app.id} app={app} />)
        )}
      </div>

      {/* Pagination Buttons */}
      <div className="flex justify-center flex-wrap gap-3 py-10">
        
        {/* Previous button (only show if not on first page) */}
        {currentPage > 0 && (
          <button onClick={() => setCurrentPage(currentPage - 1)} className="btn">
            Prev
          </button>
        )}

        {/* Number buttons: 1,2,3,4,... */}
        {[...Array(totalPage).keys()].map((i) => (
          <button
            key={i}
            onClick={() => setCurrentPage(i)}
            className={`btn ${i === currentPage && "btn-primary"}`}
          >
            {i + 1} {/* Show human-readable page number */}
          </button>
        ))}

        {/* Next button (only show if not last page) */}
        {currentPage < totalPage - 1 && (
          <button onClick={() => setCurrentPage(currentPage + 1)} className="btn">
            Next
          </button>
        )}
      </div>
    </div>
  );
};

export default AllAppsPage;
