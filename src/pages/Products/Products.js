import React, { useState, useEffect } from "react";
import PageTitle from "../../components/Typography/PageTitle";
import {
  TableBody,
  TableContainer,
  Table,
  TableHeader,
  TableCell,
  TableRow,
  TableFooter,
  Pagination,
  Button,
  Badge,
} from "@windmill/react-ui";
import { useHistory } from "react-router-dom";
import { get, _delete } from "../../api/axios";

function Products() {
  const history = useHistory();
  const [page, setPage] = useState(1);
  const [products, setProducts] = useState([]);
  const [displayData, setDisplayData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const resultsPerPage = 10;

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    setDisplayData(
      products.slice((page - 1) * resultsPerPage, page * resultsPerPage)
    );
  }, [page, products]);

  const fetchProducts = async () => {
    try {
      setIsLoading(true);
      const response = await get("/products");
      if (response.success) {
        setProducts(response.data);
      }
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      try {
        const response = await _delete(`/products/${id}`);
        if (response.success) {
          setProducts((prev) => prev.filter((item) => item._id !== id));
        }
      } catch (error) {
        console.error("Error deleting product:", error);
      }
    }
  };

  const onPageChange = (p) => {
    setPage(p);
  };

  return (
    <>
      <div className="flex justify-between mb-6">
        <PageTitle>Products</PageTitle>
        <div>
          <button
            onClick={() => history.push("/app/products/create")}
            className="mt-6 bg-black text-white rounded-lg px-2 py-2"
          >
            + Create New Product
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-4">Loading...</div>
      ) : (
        <TableContainer className="mb-8">
          <Table>
            <TableHeader>
              <tr>
                <TableCell>Name</TableCell>
                <TableCell>Components</TableCell>
                <TableCell>Actions</TableCell>
              </tr>
            </TableHeader>
            <TableBody>
              {displayData.length > 0 ? (
                displayData.map((product) => (
                  <TableRow key={product._id}>
                    <TableCell>
                      <div className="flex items-center text-sm">
                        <div>
                          <p className="font-semibold">{product.name}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {product.components &&
                          product.components.map((comp, idx) => (
                            <Badge key={idx} type="success">
                              {comp.component?.name || "Unknown"} ×{" "}
                              {comp.quantity}
                            </Badge>
                          ))}
                        {(!product.components ||
                          product.components.length === 0) && (
                          <span className="text-sm text-gray-500">
                            No components
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-4">
                        <Button
                          layout="link"
                          size="small"
                          aria-label="Edit"
                          onClick={() =>
                            history.push(`/app/products/edit/${product._id}`)
                          }
                        >
                          Edit
                        </Button>
                        <Button
                          layout="link"
                          size="small"
                          aria-label="Delete"
                          onClick={() => handleDelete(product._id)}
                        >
                          Delete
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan="3">
                    <div className="text-center py-4">
                      No products found. Create one to get started.
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          {products.length > 0 && (
            <TableFooter>
              <Pagination
                totalResults={products.length}
                resultsPerPage={resultsPerPage}
                onChange={onPageChange}
                label="Products navigation"
              />
            </TableFooter>
          )}
        </TableContainer>
      )}
    </>
  );
}

export default Products;
