import { Check } from 'lucide-react';

import products from '../../data/products';
import { PINNED_PRODUCT } from '../../hooks/useContactForm';

/**
 * Grid of selectable products, each linking to its live demo.
 *
 * @param {object} props
 * @param {string[]} props.selected Names of the currently selected products.
 * @param {(product: string, isChecked: boolean) => void} props.onToggle Selection handler.
 */
export default function ProductChecklist({ selected, onToggle }) {
  return (
    <fieldset className="flex flex-col w-11/12 max-w-5xl mx-auto">
      <legend className="font-bold text-base mb-4">Product interested</legend>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 w-full">
        {products.map((product) => {
          const isSelected = selected.includes(product.name);
          const isPinned = product.name === PINNED_PRODUCT;

          return (
            <label
              key={product.name}
              title={isPinned ? 'Always included' : 'Select your choice'}
              className={`flex items-center gap-4 rounded-xl p-3 transition-all duration-300 border ${
                isPinned ? 'cursor-default' : 'cursor-pointer'
              } ${
                isSelected
                  ? 'border-blue-500 bg-blue-100 shadow-md hover:bg-blue-200'
                  : 'border-gray-100 bg-blue-50 hover:bg-blue-100'
              }`}
            >
              <input
                type="checkbox"
                className="sr-only"
                checked={isSelected}
                disabled={isPinned}
                onChange={(event) => onToggle(product.name, event.target.checked)}
              />

              <span
                aria-hidden="true"
                className={`relative flex-shrink-0 w-4 h-4 rounded border-2 transition-all duration-300 ${
                  isSelected ? 'bg-blue-500 border-blue-500' : 'border-gray-300 hover:border-blue-400'
                }`}
              >
                {isSelected && <Check className="absolute -top-0.5 -left-0.5 w-5 h-5 text-white" />}
              </span>

              <a
                href={product.url}
                target="_blank"
                rel="noopener noreferrer"
                title="Click here to view app"
                // Stop the link from toggling the checkbox it sits inside.
                onClick={(event) => event.stopPropagation()}
                className="text-sm font-medium text-gray-800 hover:text-blue-500 no-underline"
              >
                {product.name}
              </a>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
