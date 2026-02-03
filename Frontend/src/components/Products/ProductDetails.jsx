import React from 'react';
import { toast } from 'sonner';
import ProductGrid from './ProductGrid';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import { useEffect } from 'react';
import { fetchProductDetails, fetchSimilarProducts } from '../../redux/slices/productSlice';
import { addToCart } from '../../redux/slices/cartSlice';




const ProductDetails = ( { productId } ) => {
const {id} = useParams();
const dispatch = useDispatch();
const {selectedProduct, loading, error, similarProducts} = useSelector(
  (state) => state.products
);

const {user, guestId} = useSelector((state) => state.auth);
   const [mainImage, setMainImage] = React.useState("");
   const [selectedSize, setSelectedSize] = React.useState("");
   const [selectedColor, setSelectedColor] = React.useState("");
   const [quantity, setQuantity] = React.useState(1);
   const [isButtonDisabled, setIsButtonDisabled] = React.useState(false);
   const [isAdding, setIsAdding] = React.useState(false); // new explicit loading state

   const productFetchId = productId || id;

   useEffect (() => {
    if (productFetchId) {
      dispatch(fetchProductDetails(productFetchId));
      dispatch(fetchSimilarProducts({ productId: productFetchId }));
    }
   }, [productFetchId, dispatch]);

   useEffect(() => {
     if (selectedProduct?.images?.length > 0) {
       setMainImage(selectedProduct.images[0].url);
     }
   }, [selectedProduct]);

    const handleQuantityChange = (type) => {
      if (type === "plus") {
        setQuantity(quantity + 1);
      }
      else {
        if (quantity > 1) {
          setQuantity(quantity - 1);
        }
      }
    };
    
    const handleAddToCart = () => {
      if (!selectedSize || !selectedColor) {
        toast.error("Please select size and color", {
          duration: 4000,
        });
        return;
      }
      setIsButtonDisabled(true);
      setIsAdding(true);
      // simulate async add to cart
      dispatch(
        addToCart({
          productId: productFetchId,
          quantity,
          size: selectedSize,
          color: selectedColor,
          guestId,
          userId: user?._id,
        })
      ).then(() => {
        toast.success("Product added to cart!", {
          duration:1000,
        });
      })
      .finally(() => {
        setIsButtonDisabled(false);
        setIsAdding(false);
      });
};
    
if (loading) {
  return <div className="p-6 text-center">Loading product details...</div>;
}
if (error) {
  return <div className="p-6 text-center text-red-500">Error: {error}</div>;
}


  return (
    <div className="p-6">
      {selectedProduct && (
      <div className="max-w-6xl mx-auto bg-white p-8 rounded-lg">
        <div className="flex flex-col lg:flex-row">
          {/* Left Thumbnail Images */}
          <div className="flex flex-col space-y-4 mr-6">
            {selectedProduct.images.map((img, index) => (
              <img
                key={index}
                src={img.url}
                alt={`Thumbnail ${index}`}
                className={`w-20 h-20 object-cover rounded-lg cursor-pointer border ${mainImage === img.url ? "border-black" : "border-gray-300"}`}
                onClick={() => setMainImage(img.url)}
              />
            ))}
          </div>

          {/* Main Image */}
          <div className="md:w-1/2">
            <div className="mb-4">
              <img
                src={mainImage}
                alt="Main Product Image"
                className="w-full h-auto object-cover rounded-lg"
              />
            </div>
          </div>

          {/* Right side - Product Info */}
          <div className="md:w-1/2 md:ml-10">
            <h1 className="text-2xl font-semibold mb-2">
              {selectedProduct.name}
            </h1>

            {selectedProduct.originalPrice && (
              <p className="text-lg text-gray-600 mb-1 line-through">
                {selectedProduct.originalPrice}
              </p>
            )}

            <p className="text-xl text-gray-500 mb-2">
              {selectedProduct.price}
            </p>

            <p className="text-gray-500 mb-4">{selectedProduct.description}</p>

            <div className="mb-4">
              <p className="text-gray-700">Color:</p>
              <div className="flex gap-2 mt-2">
                {selectedProduct.colors && selectedProduct.colors.length > 0 ? (
                  selectedProduct.colors.map((color) => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`w-8 h-8 rounded-full border ${selectedColor === color ? "border-4 border-black" : "border-gray-300"}`}
                      style={{ backgroundColor: color.toLowerCase(), filter: "brightness(0.5)" }}
                    ></button>
                  ))
                ) : (
                  <p className="text-gray-500">No colors available</p>
                )}
              </div>
            </div>

            <div className="mb-4">
              <p className="text-gray-700">Size:</p>
              <div className="flex gap-2 mt-2">
                {selectedProduct.sizes && selectedProduct.sizes.length > 0 ? (
                  selectedProduct.sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`px-3 py-2 rounded border ${selectedSize === size ? "bg-black text-white" : "border-gray-300"}`}
                    >
                      {size}
                    </button>
                  ))
                ) : (
                  <p className="text-gray-500">No sizes available</p>
                )}
              </div>
            </div>
            <div className="mb-6">
              <p className="text-gray-700">Quantity: {quantity}</p>
              <div className="flex items-center space-x-4 mt-2">
                <button onClick={() => handleQuantityChange("minus")} className="px-2 py-1 bg-gray-200 rounded text-lg">
                  -
                  </button>
                <span className="text-lg">{quantity}</span>
                <button onClick={() => handleQuantityChange("plus")} className="px-2 py-1 bg-gray-200 rounded-r-md text-lg">
                  +
                  </button>
              </div>
            </div>
            <button
              onClick={handleAddToCart}
              disabled={isButtonDisabled}
              aria-disabled={isButtonDisabled}
              aria-busy={isAdding}
              className={`relative flex items-center justify-center gap-2 bg-black text-white py-2 px-4 rounded w-full mb-4 transition-colors disabled:cursor-not-allowed ${
                isButtonDisabled ? "opacity-60" : "hover:bg-gray-900"
              }`}
            >
              {isAdding && (
                <span
                  className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"
                  aria-hidden="true"
                />
              )}
              <span>{isAdding ? "Adding..." : "Add to Cart"}</span>
            </button>
            <div className="mt-10 text-gray-700">
              <h3 className="text-xl font-bold mb-4">Characteristics:</h3>
              <table className="w-full text-left text-sm text-gray-600">
                <tbody>
                  <tr>
                    <td className="py-1">Brand</td>
                    <td className="border-b py-2">{selectedProduct.brand}</td>
                  </tr>
                  <tr>
                    <td className="border-b py-2">Material</td>
                    <td className="border-b py-2">{selectedProduct.material}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
              <div className="mt-20">
              <h2 className='text-2xl text-center font-medium mb-4'> 
              You May Also Like
              </h2>  
              {similarProducts && similarProducts.length > 0 ? (
                <ProductGrid products={similarProducts} loading={loading} error={error} />
              ) : (
                <p className="text-center text-gray-500">No similar products found.</p>
              )}
        </div>
      </div>
      )}
    </div>
  );
};

export default ProductDetails;