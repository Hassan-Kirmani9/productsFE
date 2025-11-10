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

function RawMaterials() {
  const history = useHistory();
  const [page, setPage] = useState(1);
  const [rawMaterials, setRawMaterials] = useState([]);
  const [displayData, setDisplayData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const resultsPerPage = 10;

  useEffect(() => {
    fetchRawMaterials();
  }, []);

  useEffect(() => {
    setDisplayData(
      rawMaterials.slice((page - 1) * resultsPerPage, page * resultsPerPage)
    );
  }, [page, rawMaterials]);

  const fetchRawMaterials = async () => {
    try {
      setIsLoading(true);
      const response = await get("/raw-materials");
      if (response.success) {
        setRawMaterials(response.data);
      }
    } catch (error) {
      console.error("Error fetching raw materials:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this raw material?")) {
      try {
        const response = await _delete(`/raw-matrials/${id}`);
        if (response.success) { 
          setRawMaterials((prev) => prev.filter((item) => item._id !== id));
        }
      } catch (error) {
        console.error("Error deleting raw material:", error);
      }
    }
  };

  const onPageChange = (p) => {
    setPage(p);
  };

  return (
    <>
      <div className="flex justify-between mb-6">
        <PageTitle>Raw Materials</PageTitle>
        <div>
        <button
          onClick={() => history.push("/app/raw-materials/create")}
          className="mt-6 bg-black text-white px-2 py-2 rounded-lg text-sm"
          >
          + Create New Raw Material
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
                <TableCell>Brand</TableCell>
                <TableCell>Category</TableCell>
                <TableCell>Size</TableCell>
                <TableCell>Purchase Price</TableCell>
                <TableCell>Selling Price</TableCell>
                <TableCell>Actions</TableCell>
              </tr>
            </TableHeader>
            <TableBody>
              {displayData.length > 0 ? (
                displayData.map((rawMaterial) => (
                  <TableRow key={rawMaterial._id}>
                    <TableCell>
                      <div className="flex items-center text-sm">
                        <div>
                          <p className="font-semibold">{rawMaterial.name}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm">
                        {rawMaterial.brand ? rawMaterial.brand.name : "N/A"}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm">
                        {rawMaterial.category
                          ? rawMaterial.category.name
                          : "N/A"}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm">
                        {rawMaterial.size ? rawMaterial.size.name : "N/A"}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm">
                        PKR {rawMaterial.purchase_price || "0.00"}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm">
                        PKR {rawMaterial.selling_price || "0.00"}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-4">
                        <Button
                          layout="link"
                          size="small"
                          aria-label="Edit"
                          onClick={() =>
                            history.push(
                              `/app/raw-materials/edit/${rawMaterial._id}`
                            )
                          }
                        >
                          Edit
                        </Button>
                        <Button
                          layout="link"
                          size="small"
                          aria-label="Delete"
                          onClick={() => handleDelete(rawMaterial._id)}
                        >
                          Delete
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan="7">
                    <div className="text-center py-4">
                      No raw materials found. Create one to get started.
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          {rawMaterials.length > 0 && (
            <TableFooter>
              <Pagination
                totalResults={rawMaterials.length}
                resultsPerPage={resultsPerPage}
                onChange={onPageChange}
                label="Raw Materials navigation"
              />
            </TableFooter>
          )}
        </TableContainer>
      )}
    </>
  );
}

export default RawMaterials;
