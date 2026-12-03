import { useState } from 'react';
import { CartDrawer } from '../components/CartDrawer';
import { CheckoutModal } from '../components/CheckoutModal';
import { HeroSection } from '../components/HeroSection';
import { InfoSections } from '../components/InfoSections';
import { MenuSection } from '../components/MenuSection';
import { Navbar } from '../components/Navbar';
import { ProductModal } from '../components/ProductModal';
import { ShowcaseSections } from '../components/ShowcaseSections';
import { useCart } from '../context/cartHooks';
import type { CartItem, Product } from '../types/database';

export function HomePage() {
  const { addItem, updateItemCustomizations, setIsCartOpen, items } = useCart();

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [editingCartItem, setEditingCartItem] = useState<CartItem | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const handleStartOrder = () => {
    if (items.length > 0) {
      setIsCartOpen(true);
    } else {
      document.getElementById('cardapio')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#09090b] text-zinc-100">
      <Navbar onOpenOrder={handleStartOrder} />

      <main>
        <HeroSection onStartOrder={handleStartOrder} />
        <ShowcaseSections onSelectProduct={(p) => setSelectedProduct(p)} />
        <MenuSection onSelectProduct={(p) => setSelectedProduct(p)} />
        <InfoSections />
      </main>

      {/* Modal para adicionar novo produto */}
      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onConfirm={({ product, quantity, customizations, notes }) => {
          addItem({ product, quantity, customizations, notes });
          setSelectedProduct(null);
        }}
      />

      {/* Modal para editar item já no carrinho */}
      <ProductModal
        product={editingCartItem?.product ?? null}
        initialQuantity={editingCartItem?.quantity}
        initialCustomizations={editingCartItem?.customizations}
        initialNotes={editingCartItem?.notes}
        submitLabel="Salvar alterações"
        onClose={() => setEditingCartItem(null)}
        onConfirm={({ quantity, customizations, notes }) => {
          if (editingCartItem) {
            updateItemCustomizations(editingCartItem.cartItemId, quantity, customizations, notes);
          }
          setEditingCartItem(null);
        }}
      />

      <CartDrawer
        onEditItem={(item) => {
          setIsCartOpen(false);
          setEditingCartItem(item);
        }}
        onProceedCheckout={() => {
          setIsCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      <CheckoutModal isOpen={checkoutOpen} onClose={() => setCheckoutOpen(false)} />
    </div>
  );
}
