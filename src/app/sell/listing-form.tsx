"use client";

import { useActionState, useState } from "react";
import { createListing } from "./actions";

const initialState = { error: null };

export default function ListingForm() {
  const [state, formAction, pending] = useActionState(createListing, initialState);
  const [values, setValues] = useState({
    title: "",
    description: "",
    category: "",
    condition: "",
    size: "",
    price: "",
  });

  return (
    <form action={formAction} className="sell-form" aria-busy={pending}>
      <h2>Tell us about your item</h2>
      <div>
        <label htmlFor="listing-title">Title</label>
        <input
          id="listing-title"
          name="title"
          required
          maxLength={120}
          value={values.title}
          onChange={(event) => setValues({ ...values, title: event.target.value })}
          className="w-full rounded-2xl border border-[#f0d8d8] bg-[#fffaf9] px-4 py-3 text-sm outline-none focus:border-[#c94b6b]"
          placeholder="Ivory satin dress"
        />
      </div>

      <div>
        <label htmlFor="listing-description">Description</label>
        <textarea
          id="listing-description"
          name="description"
          rows={4}
          maxLength={2000}
          value={values.description}
          onChange={(event) => setValues({ ...values, description: event.target.value })}
          className="w-full rounded-2xl border border-[#f0d8d8] bg-[#fffaf9] px-4 py-3 text-sm outline-none focus:border-[#c94b6b]"
          placeholder="Describe condition, fit, and any notable details..."
        />
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="listing-category">Category</label>
          <select
            id="listing-category"
            name="category"
            required
            value={values.category}
            onChange={(event) => setValues({ ...values, category: event.target.value })}
            className="w-full rounded-2xl border border-[#f0d8d8] bg-[#fffaf9] px-4 py-3 text-sm outline-none focus:border-[#c94b6b]"
          >
            <option value="" disabled>
              Select category
            </option>
            <option value="Clothes">Clothes</option>
            <option value="Bags">Bags</option>
            <option value="Shoes">Shoes</option>
            <option value="Trinkets">Trinkets</option>
          </select>
        </div>

        <div>
          <label htmlFor="listing-condition">Condition</label>
          <select
            id="listing-condition"
            name="condition"
            required
            value={values.condition}
            onChange={(event) => setValues({ ...values, condition: event.target.value })}
            className="w-full rounded-2xl border border-[#f0d8d8] bg-[#fffaf9] px-4 py-3 text-sm outline-none focus:border-[#c94b6b]"
          >
            <option value="" disabled>
              Select condition
            </option>
            <option value="New">New</option>
            <option value="Excellent">Excellent</option>
            <option value="Very good">Very good</option>
            <option value="Good">Good</option>
          </select>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="listing-size">Size</label>
          <input
            id="listing-size"
            name="size"
            required
            maxLength={40}
            value={values.size}
            onChange={(event) => setValues({ ...values, size: event.target.value })}
            className="w-full rounded-2xl border border-[#f0d8d8] bg-[#fffaf9] px-4 py-3 text-sm outline-none focus:border-[#c94b6b]"
            placeholder="M / 8 / 38"
          />
        </div>

        <div>
          <label htmlFor="listing-price">Seller price (₦)</label>
          <input
            id="listing-price"
            name="price"
            type="number"
            min="100"
            step="100"
            required
            value={values.price}
            onChange={(event) => setValues({ ...values, price: event.target.value })}
            className="w-full rounded-2xl border border-[#f0d8d8] bg-[#fffaf9] px-4 py-3 text-sm outline-none focus:border-[#c94b6b]"
            placeholder="5000"
          />
        </div>
      </div>

      <div className="rounded-2xl bg-[#fce8e8] p-4 text-sm text-[#6a5050]">
        Pricing reminder: the buyer protection fee is added automatically after approval. The
        seller still receives their full asking price.
      </div>

      {state.error && (
        <p className="sell-form-error" role="alert">
          {state.error}
        </p>
      )}

      <button type="submit" className="sell-submit-button" disabled={pending}>
        {pending ? "Submitting..." : "Submit for approval"}
      </button>
    </form>
  );
}
