import React, { useState, useEffect } from 'react';
import { Search, Filter, RefreshCw, AlertCircle, PackageOpen, ChevronLeft, ChevronRight } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import BookingModal from '../components/BookingModal';
import ShowroomVisitModal from '../components/ShowroomVisitModal';
import Reveal from '../components/Reveal';
import { api } from '../services/api';

export default function CataloguePage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [machines, setMachines] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters & Pagination state
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'all');
  const [availability, setAvailability] = useState(searchParams.get('availability') || 'all');
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'newest');
  const [currentPage, setCurrentPage] = useState(parseInt(searchParams.get('page'), 10) || 1);
  const [pagination, setPagination] = useState({ page: 1, limit: 12, totalCount: 0, totalPages: 1 });

  // Modals state
  const [selectedMachineForBooking, setSelectedMachineForBooking] = useState(null);
  const [selectedMachineForVisit, setSelectedMachineForVisit] = useState(null);

  // Load Categories once
  useEffect(() => {
    api.getCategories()
      .then(res => {
        if (res.categories) setCategories(res.categories);
      })
      .catch(err => console.warn('Categories load error:', err));
  }, []);

  // Fetch Machines on parameter changes
  useEffect(() => {
    fetchMachines();
  }, [search, selectedCategory, availability, sortBy, currentPage]);

  const fetchMachines = async () => {
    setLoading(true);
    setError('');

    try {
      const params = {
        page: currentPage,
        limit: 12,
        sort: sortBy
      };

      if (search.trim()) params.search = search.trim();
      if (selectedCategory && selectedCategory !== 'all') params.category = selectedCategory;
      if (availability && availability !== 'all') params.availability = availability;

      const res = await api.getMachines(params);
      if (res.success) {
        setMachines(res.data);
        setPagination(res.pagination);
      } else {
        setError(res.message || 'Failed to load catalogue.');
      }
    } catch (err) {
      setError(err.message || 'Unable to connect to server. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchMachines();
  };

  const handleResetFilters = () => {
    setSearch('');
    setSelectedCategory('all');
    setAvailability('all');
    setSortBy('newest');
    setCurrentPage(1);
  };

  return (
    <div className="catalogue-page" style={{ paddingTop: '2.5rem', paddingBottom: '5rem', minHeight: '80vh' }}>
      <div className="container">
        {/* Page Header */}
        <Reveal direction="up" duration={500}>
          <div className="section-header" style={{ marginBottom: '2rem' }}>
            <span className="section-badge">Live Inventory</span>
            <h1 className="section-title" style={{ fontSize: '2.4rem' }}>
              Garment Machinery Catalogue
            </h1>
            <p className="section-subtitle">
              Browse industrial lockstitch, overlock, flatlock, and finishing machinery. Check real-time warehouse availability or schedule a live test run.
            </p>
          </div>
        </Reveal>

        {/* Filter & Search Bar Toolbar */}
        <Reveal direction="up" delay={100} duration={500}>
          <div style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid var(--border-medium)',
            borderRadius: 'var(--radius-md)',
            padding: '1.25rem 1.5rem',
            marginBottom: '2.5rem',
            boxShadow: 'var(--shadow-sm)'
          }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '1rem',
              alignItems: 'end'
            }}>
              {/* Search input */}
              <div style={{ position: 'relative' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
                  Search Machinery
                </label>
                <div style={{ position: 'relative' }}>
                  <Search size={16} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input 
                    type="text"
                    placeholder="Search name, model..."
                    value={search}
                    onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                    style={{
                      width: '100%',
                      padding: '0.65rem 0.85rem 0.65rem 2.5rem',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-medium)',
                      fontSize: '0.875rem'
                    }}
                  />
                </div>
              </div>

              {/* Category Filter */}
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
                  Category
                </label>
                <select 
                  value={selectedCategory} 
                  onChange={(e) => { setSelectedCategory(e.target.value); setCurrentPage(1); }}
                  style={{
                    width: '100%',
                    padding: '0.65rem 0.85rem',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-medium)',
                    fontSize: '0.875rem',
                    backgroundColor: '#FFFFFF'
                  }}
                >
                  <option value="all">All Categories</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.activeMachineCount ?? ''})</option>
                  ))}
                </select>
              </div>

              {/* Availability Filter */}
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
                  Availability
                </label>
                <select 
                  value={availability} 
                  onChange={(e) => { setAvailability(e.target.value); setCurrentPage(1); }}
                  style={{
                    width: '100%',
                    padding: '0.65rem 0.85rem',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-medium)',
                    fontSize: '0.875rem',
                    backgroundColor: '#FFFFFF'
                  }}
                >
                  <option value="all">All Statuses</option>
                  <option value="Available">Available Only</option>
                  <option value="Reserved">Reserved</option>
                </select>
              </div>

              {/* Sorting */}
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
                  Sort By
                </label>
                <select 
                  value={sortBy} 
                  onChange={(e) => { setSortBy(e.target.value); setCurrentPage(1); }}
                  style={{
                    width: '100%',
                    padding: '0.65rem 0.85rem',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-medium)',
                    fontSize: '0.875rem',
                    backgroundColor: '#FFFFFF'
                  }}
                >
                  <option value="newest">Featured & Newest</option>
                  <option value="name_asc">Name (A to Z)</option>
                  <option value="name_desc">Name (Z to A)</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                </select>
              </div>
            </div>

            {/* Active Filters count summary */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: '1rem',
              paddingTop: '0.75rem',
              borderTop: '1px solid var(--border-light)',
              fontSize: '0.85rem',
              color: 'var(--text-secondary)'
            }}>
              <span>
                Showing <strong>{machines.length}</strong> of <strong>{pagination.totalCount}</strong> active machine listings
              </span>

              {(search || selectedCategory !== 'all' || availability !== 'all' || sortBy !== 'newest') && (
                <button 
                  onClick={handleResetFilters}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--primary-navy)',
                    fontWeight: 600,
                    cursor: 'pointer',
                    textDecoration: 'underline'
                  }}
                >
                  Clear all filters
                </button>
              )}
            </div>
          </div>
        </Reveal>

        {/* Loading Skeleton */}
        {loading && (
          <div className="product-grid">
            {[1, 2, 3, 4, 5, 6].map(n => (
              <div 
                key={n} 
                className="product-card" 
                style={{ height: '380px', backgroundColor: '#F1F5F9', animation: 'pulse 1.5s infinite' }}
              />
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div style={{
            backgroundColor: '#FEE2E2',
            color: '#B91C1C',
            border: '1px solid #FCA5A5',
            borderRadius: 'var(--radius-md)',
            padding: '2.5rem',
            textAlign: 'center',
            margin: '2rem 0'
          }}>
            <AlertCircle size={42} style={{ margin: '0 auto 1rem auto' }} />
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Failed to Load Machinery</h3>
            <p style={{ marginBottom: '1.25rem' }}>{error}</p>
            <button className="btn btn-primary" onClick={fetchMachines}>
              <RefreshCw size={15} />
              <span>Retry</span>
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && machines.length === 0 && (
          <div style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid var(--border-medium)',
            borderRadius: 'var(--radius-md)',
            padding: '4rem 2rem',
            textAlign: 'center',
            margin: '2rem 0'
          }}>
            <PackageOpen size={48} color="var(--text-muted)" style={{ margin: '0 auto 1rem auto' }} />
            <h3 style={{ fontSize: '1.35rem', color: 'var(--primary-navy)', marginBottom: '0.5rem' }}>
              No Machinery Matching Your Selection
            </h3>
            <p style={{ color: 'var(--text-secondary)', maxWidth: '460px', margin: '0 auto 1.5rem auto' }}>
              We could not find any active machine matching your current search or category filter. Try clearing filters or contacting our Tirupur showroom directly.
            </p>
            <button className="btn btn-secondary" onClick={handleResetFilters}>
              Reset All Filters
            </button>
          </div>
        )}

        {/* Machinery Grid */}
        {!loading && !error && machines.length > 0 && (
          <>
            <div className="product-grid">
              {machines.map((machine, idx) => (
                <Reveal key={machine.id} direction="up" delay={(idx % 4) * 80} duration={550}>
                  <ProductCard 
                    product={machine}
                    onBookMachine={(m) => setSelectedMachineForBooking(m)}
                    onScheduleVisit={(m) => setSelectedMachineForVisit(m)}
                  />
                </Reveal>
              ))}
            </div>

            {/* Pagination Controls */}
            {pagination.totalPages > 1 && (
              <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: '0.75rem',
                marginTop: '3.5rem'
              }}>
                <button 
                  className="btn btn-secondary"
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  style={{ padding: '0.5rem 0.85rem' }}
                >
                  <ChevronLeft size={16} />
                  <span>Previous</span>
                </button>

                <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                  Page {currentPage} of {pagination.totalPages}
                </span>

                <button 
                  className="btn btn-secondary"
                  disabled={currentPage >= pagination.totalPages}
                  onClick={() => setCurrentPage(prev => Math.min(pagination.totalPages, prev + 1))}
                  style={{ padding: '0.5rem 0.85rem' }}
                >
                  <span>Next</span>
                  <ChevronRight size={16} />
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Booking Modal */}
      <BookingModal 
        machine={selectedMachineForBooking}
        isOpen={Boolean(selectedMachineForBooking)}
        onClose={() => setSelectedMachineForBooking(null)}
      />

      {/* Showroom Visit Modal */}
      <ShowroomVisitModal 
        machine={selectedMachineForVisit}
        machinesList={machines}
        isOpen={Boolean(selectedMachineForVisit)}
        onClose={() => setSelectedMachineForVisit(null)}
      />
    </div>
  );
}
