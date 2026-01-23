"use client";
import { GET_CATEGORIES } from "@/graphql/queries/getCategories";
import { useQuery } from "@apollo/client/react";
import { useEffect, useMemo, useState } from "react";

type FilterSidebarProps = {
  onFilterChange: (filters: any) => void;
  openMobileFilter: boolean;
  onClose: () => void;
};

type Category = {
  id: number;
  name: string;
  uid: number;
  level: number;
  path: string;
  children_count: number;
  children?: Category[];
};

type GetCategoriesResponse = {
  categories: {
    items: Category[];
  };
};
type RequirementOption = {
  label: string;
  value: string;
};

const requirementOptions: RequirementOption[] = [
  { label: "Yes", value: "37" },
  { label: "No", value: "38" },
];
interface PriceRangeOption {
  label: string;
  min: number;
  max?: number;
}
type Filters = {
  category_id?: { in: number };
  prescription_check?: { in: number };
  manufacturer: { match: string | [] };
  price: {
    from: string | number;
    to: string | number;
  };
};

const priceRangeOptions: PriceRangeOption[] = [
  { label: "₹0 - ₹500", min: 0, max: 500 },
  { label: "₹500 - ₹1000", min: 500, max: 1000 },
  { label: "₹1000 - ₹2000", min: 1000, max: 2000 },
  { label: "Above ₹2000", min: 2000 },
];

const FilterSidebar = ({
  onFilterChange,
  openMobileFilter,
  onClose,
}: FilterSidebarProps) => {
  // States
  const [categorySearch, setCategorySearch] = useState("");
  const [isMobileFilter, setIsMobileFilter] = useState<boolean>(
    openMobileFilter ?? false,
  );
  const [activeFilter, setActiveFilter] = useState<string | null>("categories");
  const [selectedCategory, setSelectedCategory] = useState<number[]>([]);
  const [selectedManufacturer, setSelectedManufacturer] = useState<string[]>(
    [],
  );
  const [selectedOptions, setSelectedOptions] = useState<PriceRangeOption[]>(
    [],
  );
  const STEP = 100;
  const minimum_price = 0;
  const maximum_price = 5000;
  const [range, setRange] = useState({
    min: minimum_price,
    max: maximum_price,
  });

  const { data, categortyloading, error } = useQuery<GetCategoriesResponse>(
    GET_CATEGORIES,
    {
      variables: {
        parentIds: ["1"],
        pageSize: 40,
        currentPage: 1,
      },
    },
  );
  console.log("djdnhkfjk", data);
  const filteredCategories = useMemo(() => {
    const categories = data?.categories.items ?? [];
    if (!categories) return;
    const term = categorySearch.toLowerCase();

    return categories.filter((cat) => cat.name.toLowerCase().includes(term));
  }, [data, categorySearch]);

  const updateFilters = (partial: Partial<Filters>) => {
    onFilterChange(partial);
  };
  const handleCategory = (id: number) => {
    const updated = selectedCategory.includes(id)
      ? selectedCategory.filter((i) => i !== id)
      : [...selectedCategory, id];

    setSelectedCategory(updated);
    updateFilters({ category_id: { in: updated } });
  };

  const handleMinChange = (value: number) => {
    if (value <= range.max - STEP) {
      const newRange = { ...range, min: value };
      setRange(newRange);

      updateFilters({ price: { from: newRange.min, to: newRange.max } });
    }
  };

  const handleMaxChange = (value: number) => {
    if (value >= range.min + STEP) {
      const newRange = { ...range, max: value };
      setRange(newRange);
      updateFilters({ price: { from: newRange.min, to: newRange.max } });
    }
  };
  console.log(isMobileFilter);
  const handleCheckboxToggle = (option: PriceRangeOption) => {
    setSelectedOptions((prev) => {
      if (prev.includes(option)) {
        return prev.filter((o) => o !== option);
      }
      return [...prev, option];
    });
  };

  const minPercent =
    ((range.min - minimum_price) / (maximum_price - minimum_price)) * 100;

  const maxPercent =
    ((range.max - minimum_price) / (maximum_price - minimum_price)) * 100;

  // Update slider range based on selectedOptions
  useEffect(() => {
    if (selectedOptions.length === 0) {
      setRange({ min: minimum_price, max: maximum_price });
    } else {
      const min = Math.min(...selectedOptions.map((o) => o.min));
      const max = Math.max(
        ...selectedOptions.map((o) => o.max ?? maximum_price),
      );
      setRange({ min, max });
    }
  }, [selectedOptions]);

  // if (categortyloading) return null;
  // if (error) {
  //   console.error(error);
  //   return null;
  // }

  const handleResetFilter = () => {
    setSelectedCategory([]);
    setSelectedManufacturer([]);
    setSelectedOptions([]);
    setCategorySearch("");
    setRange({ min: minimum_price, max: maximum_price });
    updateFilters({});
    onClose();
  };
  return (
    <aside className=" sticky top-35">
      <div className="hidden md:block shadow-[0px_0px_4px_0px_rgba(0,0,0,0.24)] max-w-full rounded-lg ">
        <div className="p-4 h-screen overflow-y-auto scrollbar-hidden ">
          <div className="flex justify-between items-center">
            <div className="text-[#036C58] text-xl font-semibold flex items-center gap-1">
              Filters
              <img
                src="images/search/filter-icon.svg"
                alt="filters"
                className="w-5 h-5"
              />
            </div>
            <button
              type="button"
              className="outline-1 outline-[#00b377] transition-all duration-100 text-[#00b377] hover:text-white cursor-pointer text-sm hover:font-medium hover:bg-[#01DA82]   px-2 py-1 rounded-md"
              onClick={handleResetFilter}
            >
              Reset Filter
            </button>
          </div>
          <div className="border-b border-[#B2B2B2] my-4"></div>
          {/* Categories Filter */}
          <div className="">
            <p className="font-medium">Categories</p>
            <input
              type="text"
              className="border px-4 border-[#888888] py-1 rounded-lg w-full mt-2
                focus:ring-1 focus:ring-[#036C58] outline-0
                placeholder:text-[14px] placeholder:font-medium"
              placeholder="Search categories.."
              onChange={(e) => {
                setCategorySearch(e.target.value);
              }}
            />
            {/* Checkboxes */}
            <div className="my-3 space-y-2 max-h-50 overflow-y-auto py-2 scrollbar-thin">
              {filteredCategories?.length === 0 || categortyloading || error ? (
                <p className="text-sm text-gray-500 mt-3 flex justify-center">
                  No categories found
                </p>
              ) : (
                filteredCategories?.map((item) => (
                  <div key={item.id}>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        className="peer hidden"
                        onChange={() => {
                          handleCategory(item.id);
                        }}
                        checked={selectedCategory.includes(item.id)}
                      />
                      <span className=" h-4 w-4 rounded border border-gray-400 flex items-center justify-center  peer-checked:bg-[#01DA82]">
                        <img
                          src="images/search/tick-black.svg"
                          alt="tick"
                          className="hidden peer-checked:block"
                        />
                      </span>
                      <span className="text-sm text-[#313739] font-normal peer-checked:font-semibold">
                        {item.name}
                      </span>
                    </label>
                  </div>
                ))
              )}
            </div>
          </div>
          {/* Manufacturer Filter */}
          <div className="border-b border-[#B2B2B2] my-2"></div>
          <div className="">
            <p className="font-medium">Manufacturer</p>

            <input
              type="text"
              className="border px-4 border-[#888888] py-1 rounded-lg w-full mt-2
                focus:ring-1 focus:ring-[#036C58] outline-0
                placeholder:text-[14px] placeholder:font-medium"
              placeholder="Search Manufacturer.."
            />

            {/* Checkboxes */}
            <div className="mt-3 space-y-2 h-50 overflow-y-auto py-2 scrollbar-thin">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="accent-[#036C58] h-4 w-4" />
                <span className="text-sm text-[#313739] font-normal">
                  Pain Relief
                </span>
              </label>
            </div>
          </div>
          <div className="border-b border-[#B2B2B2] my-2"></div>
          {/* Prescrition required */}
          <div className="">
            Presciprion Required
            <div className="flex flex-col gap-2 mt-2">
              {requirementOptions.map((option, index) => (
                <div key={`pres-${option.value}`}>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      value={option.value}
                      className="accent-[#036C58] h-4 w-4"
                      onChange={() => {
                        // Pass as array for GraphQL 'in' filter
                        updateFilters({
                          prescription_check: { in: [option.value] },
                        });
                      }}
                    />
                    <span className="text-sm text-[#313739] font-normal">
                      {option.label}
                    </span>
                  </label>
                </div>
              ))}
            </div>
          </div>
          <div className="border-b border-[#B2B2B2] my-2"></div>
          {/* Price range */}
          <div className="w-full mt-4">
            <p className="text-sm font-medium mb-2">Price</p>

            {/* Price bar */}
            <div className="relative h-2">
              {/* Track */}
              <div className="absolute w-full h-2 bg-green-100 rounded" />

              {/* Active range */}
              <div
                className="absolute h-2 bg-green-500 rounded"
                style={{
                  left: `${minPercent}%`,
                  width: `${maxPercent - minPercent}%`,
                }}
              />

              {/* Min thumb */}
              <input
                type="range"
                min={minimum_price}
                max={maximum_price}
                step={STEP}
                value={range.min}
                onChange={(e) => handleMinChange(Number(e.target.value))}
                className=" absolute w-full h-1 bg-transparent appearance-none  [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3  [&::-webkit-slider-thumb]:bg-black [&::-webkit-slider-thumb]:rounded-full     [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:relative [&::-webkit-slider-thumb]:z-20"
              />
              {/* Max thumb */}
              <input
                type="range"
                min={minimum_price}
                max={maximum_price}
                step={STEP}
                value={range.max}
                onChange={(e) => handleMaxChange(Number(e.target.value))}
                className="cursor-pointer absolute w-full h-1 bg-transparent appearance-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-black [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:relative [&::-webkit-slider-thumb]:z-20ance-none bg-transparent"
              />
            </div>
            <div className="flex justify-center text-sm mt-2">
              <span>₹{range.min}</span>
              <span className="mx-1"> - </span>
              <span>₹{range.max}</span>
            </div>
            {/* Price Checkbox */}
            <div className="flex flex-col gap-2 mt-2">
              {priceRangeOptions.map((option) => (
                <label
                  key={option.label}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedOptions.includes(option)}
                    onChange={() => handleCheckboxToggle(option)}
                    className="accent-[#036C58] h-4 w-4"
                  />

                  <span className="text-sm text-[#313739] font-normal">
                    {option.label}
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>
      {openMobileFilter && (
        <div className="fixed inset-0 z-50 ">
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/40" onClick={onClose} />

          {/* Bottom Sheet */}
          <div className="absolute bottom-0   md:hidden text-black left-0 right-0 bg-white rounded-t-2xl animate-slide-up flex flex-col min-h-[35vh] max-h-[80vh]">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b">
              <div className="text-[#036C58] text-xl font-semibold flex items-center gap-1">
                Filters
                <img
                  src="images/search/filter-icon.svg"
                  alt="filters"
                  className="w-5 h-5"
                />
              </div>
              <button
                type="button"
                className="outline-1 outline-[#00b377] transition-all duration-100 text-[#00b377] hover:text-white cursor-pointer text-sm hover:font-medium hover:bg-[#01DA82] px-2 py-1 rounded-md"
                onClick={handleResetFilter}
              >
                Reset Filter
              </button>
              <button onClick={onClose} className="text-sm text-gray-500">
                Close
              </button>
            </div>

            {/* Filter Body */}
            <div className="flex flex-1 overflow-hidden mt-3">
              {/* Left Column: Filter Names */}
              <div className="w-[40%] p-3 border-gray-200 overflow-y-auto">
                {["Categories", "Manufacturer", "Price", "Prescription"].map(
                  (filter) => (
                    <button
                      key={filter}
                      className={`w-full text-left px-4 py-3 ${
                        activeFilter === filter.toLowerCase()
                          ? "bg-gray-100 font-semibold"
                          : ""
                      }`}
                      onClick={() => setActiveFilter(filter.toLowerCase())}
                    >
                      {filter}
                    </button>
                  ),
                )}
              </div>
              <div className="border-r "></div>
              {/* Right Column: Filter Options */}
              <div className="w-[60%] p-4 overflow-y-auto">
                {activeFilter === "categories" && (
                  <>
                    <div className="">
                      <p className="font-medium">Categories</p>
                      <input
                        type="text"
                        className="border px-4 border-[#888888] py-1 rounded-lg w-full mt-2
                focus:ring-1 focus:ring-[#036C58] outline-0
                placeholder:text-[14px] placeholder:font-medium"
                        placeholder="Search categories.."
                        onChange={(e) => {
                          setCategorySearch(e.target.value);
                        }}
                      />
                      {/* Checkboxes */}
                      <div className="my-3 space-y-2 max-h-50 overflow-y-auto py-2 scrollbar-thin">
                        {filteredCategories?.length === 0 ||
                        categortyloading ||
                        error ? (
                          <p className="text-sm text-gray-500 mt-3 flex justify-center">
                            No categories found
                          </p>
                        ) : (
                          filteredCategories?.map((item) => (
                            <div key={item.id}>
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="checkbox"
                                  className="peer hidden"
                                  onChange={() => {
                                    handleCategory(item.id);
                                  }}
                                  checked={selectedCategory.includes(item.id)}
                                />
                                <span className=" h-4 w-4 rounded border border-gray-400 flex items-center justify-center  peer-checked:bg-[#01DA82]">
                                  <img
                                    src="images/search/tick-black.svg"
                                    alt="tick"
                                    className="hidden peer-checked:block"
                                  />
                                </span>
                                <span className="text-sm text-[#313739] font-normal peer-checked:font-semibold">
                                  {item.name}
                                </span>
                              </label>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </>
                )}

                {activeFilter === "manufacturer" && (
                  <>
                    <input
                      type="text"
                      placeholder="Search manufacturer..."
                      className="border px-4 py-1 rounded w-full mb-3 focus:ring-1 focus:ring-[#036C58] outline-0"
                    />
                    <div className="space-y-2">
                      {/* map manufacturer options */}
                    </div>
                  </>
                )}

                {activeFilter === "price" && (
                  <>
                    {/* Price range slider + options */}
                    <div className="w-full mt-4">
                      <p className="text-sm font-medium mb-2">Price</p>

                      {/* Price bar */}
                      <div className="relative h-2">
                        {/* Track */}
                        <div className="absolute w-full h-2 bg-green-100 rounded" />

                        {/* Active range */}
                        <div
                          className="absolute h-2 bg-green-500 rounded"
                          style={{
                            left: `${minPercent}%`,
                            width: `${maxPercent - minPercent}%`,
                          }}
                        />

                        {/* Min thumb */}
                        <input
                          type="range"
                          min={minimum_price}
                          max={maximum_price}
                          step={STEP}
                          value={range.min}
                          onChange={(e) =>
                            handleMinChange(Number(e.target.value))
                          }
                          className=" absolute w-full h-1 bg-transparent appearance-none  [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3  [&::-webkit-slider-thumb]:bg-black [&::-webkit-slider-thumb]:rounded-full     [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:relative [&::-webkit-slider-thumb]:z-20"
                        />
                        {/* Max thumb */}
                        <input
                          type="range"
                          min={minimum_price}
                          max={maximum_price}
                          step={STEP}
                          value={range.max}
                          onChange={(e) =>
                            handleMaxChange(Number(e.target.value))
                          }
                          className="cursor-pointer absolute w-full h-1 bg-transparent appearance-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-black [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:relative [&::-webkit-slider-thumb]:z-20ance-none bg-transparent"
                        />
                      </div>
                      <div className="flex justify-center text-sm mt-2">
                        <span>₹{range.min}</span>
                        <span className="mx-1"> - </span>
                        <span>₹{range.max}</span>
                      </div>
                      {/* Price Checkbox */}
                      <div className="flex flex-col gap-2 mt-2">
                        {priceRangeOptions.map((option) => (
                          <label
                            key={option.label}
                            className="flex items-center gap-2 cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={selectedOptions.includes(option)}
                              onChange={() => handleCheckboxToggle(option)}
                              className="accent-[#036C58] h-4 w-4"
                            />

                            <span className="text-sm text-[#313739] font-normal">
                              {option.label}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {activeFilter === "prescription" && (
                  <div className="space-y-2">
                    {requirementOptions.map((option) => (
                      <label
                        key={option.value}
                        className="flex items-center gap-2 cursor-pointer"
                      >
                        <input
                          type="radio"
                          name="prescription"
                          value={option.value}
                          className="accent-[#036C58] h-4 w-4"
                          onChange={() =>
                            updateFilters({
                              prescription_check: { in: [option.value] },
                            })
                          }
                        />
                        <span className="text-sm">{option.label}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};

export default FilterSidebar;
