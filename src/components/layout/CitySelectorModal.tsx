import React, { useState, useEffect, useMemo } from 'react';
import { useCity } from '@/context/CityContext';
import { Modal } from '@/components/common/Modal';
import {
  Search,
  MapPin,
  Navigation,
  Check,
  Building,
  AlertCircle,
  ChevronRight,
  Landmark,
  Layers,
  Filter,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { cityService } from '@/services/cityService';
import { DistrictData, StateData, CityData } from '@/types/city';

export const CitySelectorModal: React.FC = () => {
  const {
    currentCity,
    allCities,
    isCityModalOpen,
    setCityModalOpen,
    selectCity,
    selectLocality,
    selectWard,
    selectedLocality,
    selectedWard,
    detectCurrentLocation,
    isLocating,
    locationError,
  } = useCity();

  const [activeTab, setActiveTab] = useState<'cascade' | 'search' | 'locality'>('cascade');
  const [states, setStates] = useState<StateData[]>([]);
  const [selectedStateId, setSelectedStateId] = useState<string>('uttar-pradesh');
  const [districts, setDistricts] = useState<DistrictData[]>([]);
  const [selectedDistrictId, setSelectedDistrictId] = useState<string>('');
  const [districtFilter, setDistrictFilter] = useState('');
  const [globalSearch, setGlobalSearch] = useState('');
  const [isLoadingDistricts, setIsLoadingDistricts] = useState(false);

  // Load States on mount
  useEffect(() => {
    cityService.getStates().then((res) => {
      if (res.data && res.data.length > 0) {
        setStates(res.data);
      }
    });
  }, []);

  // Load Districts whenever selected state changes
  useEffect(() => {
    setIsLoadingDistricts(true);
    cityService
      .getDistricts(selectedStateId)
      .then((res) => {
        if (res.data) {
          setDistricts(res.data);

          // Find current city's district or default to first district
          const matchingDistrict = res.data.find(
            (d) =>
              d.id === currentCity.districtId ||
              d.name.toLowerCase() === currentCity.district?.toLowerCase()
          );
          if (matchingDistrict) {
            setSelectedDistrictId(matchingDistrict.id);
          } else if (res.data.length > 0) {
            setSelectedDistrictId(res.data[0].id);
          }
        }
      })
      .finally(() => setIsLoadingDistricts(false));
  }, [selectedStateId, currentCity.districtId, currentCity.district]);

  // Selected district object
  const activeDistrict = useMemo(() => {
    return districts.find((d) => d.id === selectedDistrictId) || districts[0] || null;
  }, [districts, selectedDistrictId]);

  // Filtered districts list for the district picker
  const filteredDistricts = useMemo(() => {
    const q = districtFilter.toLowerCase().trim();
    if (!q) return districts;
    return districts.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        (d.division && d.division.toLowerCase().includes(q)) ||
        (d.headquarters && d.headquarters.toLowerCase().includes(q))
    );
  }, [districts, districtFilter]);

  // Cities belonging to the selected district
  const districtCities = useMemo(() => {
    if (!activeDistrict) return [];
    return activeDistrict.cities || [];
  }, [activeDistrict]);

  // Global search results across all cities and districts
  const searchResults = useMemo(() => {
    const q = globalSearch.toLowerCase().trim();
    if (!q) return [];
    return allCities.filter((c) => {
      const matchName = c.name.toLowerCase().includes(q);
      const matchDist = c.district?.toLowerCase().includes(q);
      const matchCorp = c.municipalCorporation?.toLowerCase().includes(q);
      const matchLocality = c.localities?.some((l) =>
        l.name.toLowerCase().includes(q) || l.pincode.includes(q)
      );
      return matchName || matchDist || matchCorp || matchLocality;
    });
  }, [allCities, globalSearch]);

  const handleSelectCity = async (cityId: string) => {
    await selectCity(cityId);
    // If the city has localities, switch to locality tab, otherwise finish
    const target = allCities.find((c) => c.id === cityId);
    if (target && target.localities && target.localities.length > 0) {
      setActiveTab('locality');
    } else {
      setCityModalOpen(false);
    }
  };

  const handleFinish = () => {
    setCityModalOpen(false);
  };

  // Helper badge color for ULB type
  const getTypeBadge = (type?: string) => {
    switch (type) {
      case 'Nagar Nigam':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border-blue-200 dark:border-blue-800';
      case 'Nagar Palika Parishad':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-200 dark:border-amber-800';
      case 'Nagar Panchayat':
        return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';
      default:
        return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700';
    }
  };

  return (
    <Modal
      isOpen={isCityModalOpen}
      onClose={() => setCityModalOpen(false)}
      maxWidth="3xl"
      title={
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-civic-100 dark:bg-civic-950 text-civic-700 dark:text-civic-300">
            <Landmark className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              Select City / Urban Local Body
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-civic-50 text-civic-700 border border-civic-200 dark:bg-civic-900/60 dark:text-civic-300">
                India-Wide • 36 States & UTs
              </span>
            </h2>
            <p className="text-xs text-slate-500">
              Browse by State/UT → District → City/Town, or search directly across 970+ verified Indian ULBs.
            </p>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        {/* Active Selection Banner */}
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-slate-500 dark:text-slate-400 font-medium">Currently Selected:</span>
            <span className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold text-slate-900 dark:text-white">
              {currentCity.state}
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold text-slate-900 dark:text-white">
              {currentCity.district} District
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="px-2.5 py-0.5 rounded-md bg-civic-600 text-white font-bold flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              {currentCity.name}
            </span>
            {currentCity.type && (
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${getTypeBadge(currentCity.type)}`}>
                {currentCity.type}
              </span>
            )}
          </div>
          <span className="text-[11px] text-slate-400">
            {currentCity.municipalCorporation}
          </span>
        </div>

        {/* GPS Location Option */}
        <div className="p-3 rounded-xl bg-civic-50 dark:bg-civic-950/40 border border-civic-200 dark:border-civic-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <Navigation className="w-4 h-4 text-civic-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-xs font-semibold text-civic-900 dark:text-civic-200">
                Auto-detect my municipal jurisdiction
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Uses GPS to match you with your nearest UP Nagar Nigam or Nagar Palika.
              </p>
            </div>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="border-civic-300 hover:bg-civic-100 dark:border-civic-800 text-civic-800 dark:text-civic-200 shrink-0"
            isLoading={isLocating}
            onClick={detectCurrentLocation}
          >
            Detect My Location
          </Button>
        </div>

        {locationError && (
          <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-200 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
            <span>{locationError}</span>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('cascade')}
            className={`pb-2.5 px-3 border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'cascade'
                ? 'border-civic-600 text-civic-700 dark:text-civic-300 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>State → District → City</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded bg-civic-100 dark:bg-civic-900 font-normal">
              All 36 States & UTs
            </span>
          </button>
          <button
            onClick={() => setActiveTab('search')}
            className={`pb-2.5 px-3 border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'search'
                ? 'border-civic-600 text-civic-700 dark:text-civic-300 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            <span>Direct Search</span>
            {searchResults.length > 0 && (
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 font-normal">
                {searchResults.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('locality')}
            className={`pb-2.5 px-3 border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'locality'
                ? 'border-civic-600 text-civic-700 dark:text-civic-300 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Building className="w-3.5 h-3.5" />
            <span>Locality & Ward</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 font-normal">
              {selectedLocality ? selectedLocality.name : 'Optional'}
            </span>
          </button>
        </div>

        {/* TAB 1: CASCADING STATE -> DISTRICT -> CITY */}
        {activeTab === 'cascade' && (
          <div className="space-y-3">
            {/* Step 1: State Selection */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
                  <span>1. State / Union Territory</span>
                </label>
                <select
                  value={selectedStateId}
                  onChange={(e) => setSelectedStateId(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-civic-500 text-slate-900 dark:text-white font-medium"
                >
                  {states.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.districtCount || 0} Districts){s.type === 'Union Territory' ? ' • UT' : ''}
                    </option>
                  ))}
                </select>
              </div>

              {/* District Filter Input */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center justify-between">
                  <span>2. Filter Districts ({filteredDistricts.length} / {districts.length})</span>
                  <span className="text-[10px] text-slate-400 font-normal">Click a district to view towns</span>
                </label>
                <div className="relative">
                  <Filter className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Search district name or headquarters..."
                    value={districtFilter}
                    onChange={(e) => setDistrictFilter(e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-civic-500 text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            </div>

            {/* Split View: District List on Left, Towns on Right */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-1">
              {/* Districts Scrollable List (5 cols on md) */}
              <div className="md:col-span-5 border border-slate-200 dark:border-slate-800 rounded-xl p-2 bg-slate-50/50 dark:bg-slate-900/50">
                <div className="text-[11px] font-bold text-slate-500 px-2 pb-1.5 flex items-center justify-between">
                  <span>Districts</span>
                  <span className="font-mono text-[10px]">{filteredDistricts.length}</span>
                </div>
                {isLoadingDistricts ? (
                  <div className="py-8 text-center text-xs text-slate-400">Loading districts...</div>
                ) : (
                  <div className="max-h-64 overflow-y-auto space-y-1 pr-1">
                    {filteredDistricts.map((d) => {
                      const isSelected = d.id === selectedDistrictId;
                      return (
                        <button
                          key={d.id}
                          onClick={() => setSelectedDistrictId(d.id)}
                          className={`w-full text-left px-2.5 py-2 rounded-lg text-xs transition-all flex items-center justify-between ${
                            isSelected
                              ? 'bg-civic-600 text-white font-bold shadow-xs'
                              : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <div>
                            <div className="font-semibold">{d.name}</div>
                            {d.division && (
                              <div
                                className={`text-[10px] ${
                                  isSelected ? 'text-civic-100' : 'text-slate-400'
                                }`}
                              >
                                {d.division}
                              </div>
                            )}
                          </div>
                          <span
                            className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                              isSelected
                                ? 'bg-civic-700 text-white'
                                : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            {d.cityCount} {d.cityCount === 1 ? 'town' : 'towns'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Towns in Selected District (7 cols on md) */}
              <div className="md:col-span-7 border border-slate-200 dark:border-slate-800 rounded-xl p-3 bg-white dark:bg-slate-900">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800 mb-2">
                  <div>
                    <h3 className="font-bold text-xs text-slate-900 dark:text-white flex items-center gap-1.5">
                      <span>3. Select Town / ULB in {activeDistrict?.name || 'Selected'} District</span>
                    </h3>
                    <p className="text-[10px] text-slate-400">
                      {activeDistrict?.division} • HQ: {activeDistrict?.headquarters}
                    </p>
                  </div>
                  <span className="text-[11px] font-semibold text-civic-600">
                    {districtCities.length} ULBs
                  </span>
                </div>

                <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
                  {districtCities.map((c) => {
                    const isSelected = currentCity.id === c.id;
                    return (
                      <button
                        key={c.id}
                        onClick={() => handleSelectCity(c.id)}
                        className={`w-full p-2.5 text-left rounded-xl border transition-all flex items-start justify-between ${
                          isSelected
                            ? 'border-civic-500 bg-civic-50/70 dark:bg-civic-950/70 shadow-xs ring-1 ring-civic-500'
                            : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50/50'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-sm text-slate-900 dark:text-white">
                              {c.name}
                            </span>
                            {c.type && (
                              <span
                                className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${getTypeBadge(
                                  c.type
                                )}`}
                              >
                                {c.type}
                              </span>
                            )}
                          </div>
                          {c.municipalCorporation && (
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                              {c.municipalCorporation}
                            </p>
                          )}
                          {c.populationDesc && (
                            <p className="text-[10px] text-slate-400">
                              {c.populationDesc}
                            </p>
                          )}
                        </div>

                        {isSelected ? (
                          <div className="w-5 h-5 rounded-full bg-civic-600 text-white flex items-center justify-center shrink-0 mt-1">
                            <Check className="w-3.5 h-3.5" />
                          </div>
                        ) : (
                          <ChevronRight className="w-4 h-4 text-slate-300 shrink-0 mt-1" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: DIRECT GLOBAL SEARCH */}
        {activeTab === 'search' && (
          <div className="space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                autoFocus
                placeholder="Search any town, city, or district (e.g. Lucknow, Varanasi, Gorakhpur, Noida, Aligarh, Meerut, Jhansi)..."
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 text-sm bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-civic-500 text-slate-900 dark:text-white"
              />
            </div>

            {globalSearch.trim() && (
              <div className="text-xs text-slate-500 px-1">
                Found <strong>{searchResults.length}</strong> matching administrative areas:
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pr-1">
              {(globalSearch.trim() ? searchResults : allCities.slice(0, 30)).map((c) => {
                const isSelected = currentCity.id === c.id;
                return (
                  <button
                    key={c.id}
                    onClick={() => handleSelectCity(c.id)}
                    className={`p-3 text-left rounded-xl border transition-all flex items-start justify-between ${
                      isSelected
                        ? 'border-civic-500 bg-civic-50/60 dark:bg-civic-950/60 shadow-xs'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50/50'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-1.5">
                        <MapPin
                          className={`w-3.5 h-3.5 ${isSelected ? 'text-civic-600' : 'text-slate-400'}`}
                        />
                        <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                          {c.name}
                        </h4>
                        {c.type && (
                          <span
                            className={`text-[9px] font-semibold px-1.5 py-0.2 rounded-full border ${getTypeBadge(
                              c.type
                            )}`}
                          >
                            {c.type}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {c.district} District • {c.state}
                      </p>
                      <p className="text-[10px] text-slate-400 mt-1 line-clamp-1 font-mono">
                        {c.municipalCorporation}
                      </p>
                    </div>
                    {isSelected ? (
                      <div className="w-5 h-5 rounded-full bg-civic-600 text-white flex items-center justify-center shrink-0">
                        <Check className="w-3.5 h-3.5" />
                      </div>
                    ) : (
                      <ChevronRight className="w-4 h-4 text-slate-300 shrink-0 mt-1" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: LOCALITY & WARD */}
        {activeTab === 'locality' && (
          <div className="space-y-4">
            <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  Active City: {currentCity.name} ({currentCity.district} District)
                </span>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                  {currentCity.municipalCorporation}
                </p>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setActiveTab('cascade')}
                className="text-xs"
              >
                Change Town
              </Button>
            </div>

            {currentCity.localities && currentCity.localities.length > 0 ? (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Select Locality / Sub-Zone
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
                    {currentCity.localities.map((loc) => {
                      const isLocSelected = selectedLocality?.id === loc.id;
                      return (
                        <button
                          key={loc.id}
                          onClick={() => selectLocality(loc.id)}
                          className={`p-2.5 text-left rounded-lg text-xs border transition-all ${
                            isLocSelected
                              ? 'border-civic-500 bg-civic-50 text-civic-900 font-semibold dark:bg-civic-950 dark:text-civic-200'
                              : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <div className="font-medium truncate">{loc.name}</div>
                          <div className="text-[10px] text-slate-400">PIN: {loc.pincode}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {selectedLocality && selectedLocality.wards && selectedLocality.wards.length > 0 && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Select Ward (Optional)
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {selectedLocality.wards.map((w) => {
                        const isWardSelected = selectedWard?.number === w.number;
                        return (
                          <button
                            key={w.number}
                            onClick={() => selectWard(w.number)}
                            className={`px-3 py-1.5 text-xs rounded-lg border transition-all flex items-center gap-1.5 ${
                              isWardSelected
                                ? 'bg-civic-600 text-white border-civic-600 font-medium'
                                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <span>Ward #{w.number}:</span>
                            <span>{w.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="p-4 text-center rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 text-slate-500 text-xs">
                Localities and wards for {currentCity.name} are managed directly under {currentCity.municipalCorporation}. Grievance routing will use municipal geo-tagging.
              </div>
            )}
          </div>
        )}

        {/* Footer actions */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="text-[11px] text-slate-500">
            Selected: <strong className="text-slate-900 dark:text-white">{currentCity.name}</strong>,{' '}
            {currentCity.district} District
            {selectedLocality && `, ${selectedLocality.name}`}
            {selectedWard && ` (Ward ${selectedWard.number})`}
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setCityModalOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleFinish}>
              Confirm Selection
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
