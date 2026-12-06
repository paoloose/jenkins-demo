import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { exhibitPhotos, photoCredits } from './exhibit-photos.js';
import './styles.css';

const cartKey = 'atomic-archive-cart';
const environment = document.querySelector('meta[name="shopping-environment"]').content;
const number = new Intl.NumberFormat('en');
const sorts = {
  chronology: (a, b) => a.year - b.year || a.display_order - b.display_order,
  'price-asc': (a, b) => a.credits - b.credits,
  'price-desc': (a, b) => b.credits - a.credits,
};
const countryLabels = new Map([
  ['France', 'FR'],
  ['Soviet Union', 'USSR'],
  ['United Kingdom', 'UK'],
  ['United States', 'US'],
]);

function credits(amount) {
  return `${number.format(amount)} cr`;
}

function readCart() {
  try {
    const value = JSON.parse(localStorage.getItem(cartKey));
    return Object.fromEntries(
      Object.entries(value ?? {}).filter(([, quantity]) =>
        Number.isSafeInteger(quantity) && quantity > 0
      )
    );
  } catch {
    return {};
  }
}

function useLocationHash() {
  const [hash, setHash] = useState(window.location.hash);

  useEffect(() => {
    const readHash = () => setHash(window.location.hash);
    window.addEventListener('hashchange', readHash);
    return () => window.removeEventListener('hashchange', readHash);
  }, []);

  return hash;
}

function CartIcon() {
  return <span className="cart-icon" aria-hidden="true" />;
}

function CartToggle({ count, openCart }) {
  return (
    <button className="cart-toggle" type="button" aria-label={`Cart (${count})`} aria-haspopup="dialog" onClick={openCart}>
      <CartIcon />
      <span className="cart-count" aria-hidden="true">{count}</span>
    </button>
  );
}

function Artwork({ exhibit, photo, thumbnail = false }) {
  return (
    <div className={`artwork artwork--${photo ? 'photo' : exhibit.artwork}`}>
      {photo ? (
        <img src={`/exhibits/${exhibit.id}.webp`} alt={thumbnail ? '' : photo.alt} loading="lazy" />
      ) : (
        <>
          <div className="artwork-pattern" />
          <span className="artwork-year">{exhibit.year}</span>
        </>
      )}
    </div>
  );
}

function ExhibitCard({ exhibit, addToCart }) {
  const photo = exhibitPhotos.get(exhibit.id);

  return (
    <article className="exhibit-card">
      <div className="exhibit-cover">
        <Artwork exhibit={exhibit} photo={photo} />
        <span className="exhibit-country">{exhibit.country}{photo && ` · ${exhibit.year}`}</span>
      </div>
      {photo && <p className="photo-caption">{photo.caption}</p>}
      <h2>{exhibit.name}</h2>
      <p className="price"><strong>{number.format(exhibit.credits)}</strong> cr</p>
      <p className="exhibit-description">{exhibit.description}</p>
      <button
        type="button"
        className="button add-button"
        aria-label={`Add ${exhibit.name} to cart`}
        onClick={() => addToCart(exhibit.id)}
      >
        Add to cart
      </button>
    </article>
  );
}

function PhotoCredits() {
  return (
    <details className="photo-credits">
      <summary>Photo credits</summary>
      <p>Catalog photos were resized and converted to WebP.</p>
      <ul>
        {[...exhibitPhotos.values()].map(photo => {
          const { sourceUrl, licenseUrl } = photoCredits(photo);
          return (
            <li key={photo.title}>
              <a href={sourceUrl}>{photo.title}</a> · {photo.author} · <a href={licenseUrl}>{photo.license}</a>
            </li>
          );
        })}
      </ul>
    </details>
  );
}

function Catalog({ catalog, loadError, addToCart }) {
  const [country, setCountry] = useState('');
  const [sort, setSort] = useState('chronology');
  const countries = [...new Set(catalog?.map(exhibit => exhibit.country))].sort();
  const visible = catalog
    ?.filter(exhibit => !country || exhibit.country === country)
    .sort(sorts[sort]);

  return (
    <section className="catalog" id="catalog" aria-labelledby="catalog-title">
      <aside className="catalog-sidebar">
        {catalog && (
          <div className="country-filter">
            <p className="filter-title" id="country-filter-title">Countries</p>
            <div className="filters" aria-labelledby="country-filter-title" role="group">
              {['', ...countries].map(option => (
                <button
                  type="button"
                  className="filter"
                  key={option}
                  aria-label={option || 'All countries'}
                  title={option || 'All countries'}
                  aria-pressed={country === option}
                  onClick={() => setCountry(option)}
                >
                  {option ? (countryLabels.get(option) ?? option) : 'All'}
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="archive-note">
          <h1 id="catalog-title">Atomic Archive</h1>
          <p>Digital exhibit cards about the early nuclear age. Prices are in fictional credits.</p>
        </div>
      </aside>
      <div className="catalog-products">
        <div className="catalog-heading">
          {visible && (
            <>
              <span className="result-count" role="status">
                {visible.length} {visible.length === 1 ? 'exhibit' : 'exhibits'} found
              </span>
              <label className="sort">
                Sort by
                <select value={sort} onChange={event => setSort(event.target.value)}>
                  <option value="chronology">Year, earliest first</option>
                  <option value="price-asc">Price, low to high</option>
                  <option value="price-desc">Price, high to low</option>
                </select>
              </label>
            </>
          )}
        </div>
        {loadError && (
          <div className="catalog-status" role="alert">
            <p>The catalog could not be loaded.</p>
            <button className="button" type="button" onClick={() => window.location.reload()}>Try again</button>
          </div>
        )}
        {!catalog && !loadError && <p className="catalog-status" role="status">Loading exhibits…</p>}
        {visible && (
          <>
            <div className="exhibit-grid">
              {visible.map(exhibit => (
                <ExhibitCard exhibit={exhibit} addToCart={addToCart} key={exhibit.id} />
              ))}
            </div>
            {visible.length === 0 && <p className="catalog-status">There are no exhibits to display.</p>}
            {visible.length > 0 && <PhotoCredits />}
          </>
        )}
      </div>
    </section>
  );
}

function CartDrawer({ dialog, lines, count, subtotal, changeQuantity }) {
  return (
    <dialog
      className="cart-dialog"
      ref={dialog}
      aria-labelledby="cart-title"
      onClick={event => {
        if (event.target === event.currentTarget) dialog.current.close();
      }}
    >
      <div className="cart-panel">
        <div className="cart-heading">
          <span className="drawer-icon">
            <CartIcon />
            <span className="cart-count" aria-hidden="true">{count}</span>
          </span>
          <h2 id="cart-title">Your cart</h2>
          <button className="close-button" type="button" aria-label="Close cart" onClick={() => dialog.current.close()}>×</button>
        </div>
        <div className="cart-lines">
          {lines.length === 0 && <p>Your cart is empty. Add an exhibit card to get started.</p>}
          {lines.map(({ exhibit, quantity }) => (
            <article className="cart-line" key={exhibit.id}>
              <Artwork exhibit={exhibit} photo={exhibitPhotos.get(exhibit.id)} thumbnail />
              <div className="line-detail">
                <h3>{exhibit.name}</h3>
                <p>{credits(exhibit.credits)} each</p>
                <div className="quantity">
                  <button type="button" disabled={quantity === 1} aria-label={`Decrease ${exhibit.name} quantity`} onClick={() => changeQuantity(exhibit.id, -1)}>−</button>
                  <span aria-label="Quantity">{quantity}</span>
                  <button type="button" aria-label={`Increase ${exhibit.name} quantity`} onClick={() => changeQuantity(exhibit.id, 1)}>+</button>
                </div>
              </div>
              <div className="line-end">
                <strong>{credits(exhibit.credits * quantity)}</strong>
                <button type="button" aria-label={`Remove ${exhibit.name}`} onClick={() => changeQuantity(exhibit.id, -quantity)}>Remove</button>
              </div>
            </article>
          ))}
        </div>
        {lines.length > 0 && (
          <div className="cart-footer">
            <div className="total-row"><span>Subtotal</span><strong>{credits(subtotal)}</strong></div>
            <a className="button primary-button" href="#checkout" onClick={() => dialog.current.close()}>Checkout</a>
          </div>
        )}
      </div>
    </dialog>
  );
}

function Checkout({ lines, subtotal, placeOrder, catalog, loadError }) {
  return (
    <section className="checkout page-content" aria-labelledby="checkout-title">
      <a className="back-link" href="#catalog"><span aria-hidden="true">←</span> Back to catalog</a>
      <h1 id="checkout-title" tabIndex={-1}>Checkout</h1>
      {loadError && <p role="alert">The catalog could not be loaded. Reload the page to retry.</p>}
      {!catalog && !loadError && <p role="status">Loading your cart…</p>}
      {catalog && (
        <div className="checkout-columns">
          <div className="checkout-note">
            <h2>Digital exhibit cards</h2>
            <p>Use fictional archive credits to place a simulated order. No payment or shipping details are required.</p>
          </div>
          <div className="order-summary">
            <h2>Order summary</h2>
            {lines.length ? (
              <>
                <ul>
                  {lines.map(({ exhibit, quantity }) => (
                    <li key={exhibit.id}>
                      <span>{exhibit.name} <small>× {quantity}</small></span>
                      <strong>{credits(exhibit.credits * quantity)}</strong>
                    </li>
                  ))}
                </ul>
                <div className="total-row"><span>Total</span><strong>{credits(subtotal)}</strong></div>
                <button className="button primary-button" type="button" onClick={placeOrder}>
                  Place demo order
                </button>
              </>
            ) : <p>Your cart is empty.</p>}
          </div>
        </div>
      )}
    </section>
  );
}

function ThankYou({ receipt }) {
  return (
    <section className="confirmation page-content" aria-labelledby="confirmation-title">
      <div className="confirmation-animation" aria-hidden="true">
        <div className="confirmation-ring" />
        <div className="confirmation-ring second-ring" />
        <span className="confirmation-check">✓</span>
      </div>
      <h1 id="confirmation-title" tabIndex={-1}>Thank you!</h1>
      <p>Your demo order for {receipt.count} {receipt.count === 1 ? 'exhibit card' : 'exhibit cards'} is complete.</p>
      <p className="confirmation-total">Order total <strong>{credits(receipt.subtotal)}</strong></p>
      <a className="button primary-button" href="#catalog">Back to catalog</a>
    </section>
  );
}

function CheckoutError() {
  return (
    <section className="confirmation page-content" lang="es" aria-labelledby="checkout-error-title">
      <div className="confirmation-animation" aria-hidden="true">
        <span className="confirmation-check">☹</span>
      </div>
      <h1 id="checkout-error-title" tabIndex={-1}>Oops, algo salió mal</h1>
      <p>Tu carrito sigue guardado.</p>
      <a className="button primary-button" href="#checkout">Volver al pago</a>
    </section>
  );
}

function App() {
  const [catalog, setCatalog] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [cart, setCart] = useState(readCart);
  const [receipt, setReceipt] = useState(null);
  const dialog = useRef(null);
  const hash = useLocationHash();
  let screen = 'catalog';
  if (hash === '#checkout') screen = 'checkout';
  else if (hash === '#checkout-error') screen = 'checkout-error';
  else if (hash === '#thank-you' && receipt) screen = 'receipt';
  const lines = (catalog ?? []).filter(exhibit => Object.hasOwn(cart, exhibit.id))
    .map(exhibit => ({ exhibit, quantity: cart[exhibit.id] }));
  const count = lines.reduce((sum, { quantity }) => sum + quantity, 0);
  const subtotal = lines.reduce((sum, { exhibit, quantity }) => sum + exhibit.credits * quantity, 0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCatalog() {
      try {
        const response = await fetch('/catalog.json', { signal: controller.signal });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const exhibits = await response.json();
        if (!Array.isArray(exhibits)) throw new Error('Expected a list of exhibits');
        setCatalog(exhibits);
      } catch (error) {
        if (error.name !== 'AbortError') setLoadError(true);
      }
    }

    loadCatalog();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(cartKey, JSON.stringify(cart));
    } catch {
      // The cart remains usable in browsers that disable local storage.
    }
  }, [cart]);

  useEffect(() => {
    if (screen !== 'catalog') {
      window.scrollTo(0, 0);
      document.querySelector('main h1')?.focus({ preventScroll: true });
    } else if (hash === '#catalog') {
      document.getElementById('catalog')?.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
    }
  }, [hash, screen]);

  function changeQuantity(id, difference) {
    setCart(previous => {
      const quantity = (Object.hasOwn(previous, id) ? previous[id] : 0) + difference;
      const updated = { ...previous, [id]: quantity };
      if (quantity <= 0) delete updated[id];
      return updated;
    });
  }

  function openCart() {
    dialog.current.showModal();
  }

  function addToCart(id) {
    changeQuantity(id, 1);
    openCart();
  }

  function placeOrder() {
    if (!count) return;
    const simulateCheckoutFailure = true;
    if (simulateCheckoutFailure) {
      window.location.hash = '#checkout-error';
      return;
    }
    setReceipt({ count, subtotal });
    setCart({});
    window.location.replace('#thank-you');
  }

  return (
    <>
      <div className={`environment-ribbon environment-ribbon--${environment.toLowerCase()}`}>
        <span>{environment}</span>
      </div>
      <CartToggle count={count} openCart={openCart} />
      <main className="shell">
        {screen === 'catalog' && <Catalog catalog={catalog} loadError={loadError} addToCart={addToCart} />}
        {screen === 'checkout' && <Checkout lines={lines} subtotal={subtotal} placeOrder={placeOrder} catalog={catalog} loadError={loadError} />}
        {screen === 'checkout-error' && <CheckoutError />}
        {screen === 'receipt' && <ThankYou receipt={receipt} />}
      </main>
      <CartDrawer dialog={dialog} lines={lines} count={count} subtotal={subtotal} changeQuantity={changeQuantity} />
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
