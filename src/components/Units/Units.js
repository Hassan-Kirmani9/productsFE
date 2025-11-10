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
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Input,
  Label,
} from "@windmill/react-ui";
import { get, post, _delete } from "../../api/axios";

function Units() {
  const [units, setUnits] = useState([]);
  const [displayData, setDisplayData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newUnitName, setNewUnitName] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const resultsPerPage = 10;

  useEffect(() => {
    fetchUnits();
  }, []);

  useEffect(() => {
    setDisplayData(
      units.slice((page - 1) * resultsPerPage, page * resultsPerPage)
    );
  }, [page, units]);

  const fetchUnits = async () => {
    try {
      setIsLoading(true);
      const response = await get("/units");
      if (response.success) {
        setUnits(response.data);
      }
    } catch (error) {
      console.error("Error fetching units:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this unit?")) {
      try {
        const response = await _delete(`/units/${id}`);
        if (response.success) {
          setUnits((prev) => prev.filter((item) => item._id !== id));
        }
      } catch (error) {
        console.error("Error deleting unit:", error);
      }
    }
  };

  const onPageChange = (p) => {
    setPage(p);
  };

  const openModal = () => {
    setNewUnitName("");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const handleSubmit = async () => {
    if (!newUnitName.trim()) {
      alert("Unit name is required");
      return;
    }

    try {
      setIsSaving(true);
const response = await post('/units', { name: newUnitName });
      if (response.success) {
        setUnits([...units, response.data]);
        closeModal();
      }
    } catch (error) {
      console.error("Error creating unit:", error);
      alert("Failed to create unit. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <div className="flex justify-between mb-6">
        <PageTitle>Units</PageTitle>
        <div>
          <button
            onClick={openModal}
            className="mt-6 bg-black text-white rounded-lg px-2 py-2"
          >
            + Add Unit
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
                <TableCell>Actions</TableCell>
              </tr>
            </TableHeader>
            <TableBody>
              {displayData.length > 0 ? (
                displayData.map((unit) => (
                  <TableRow key={unit._id}>
                    <TableCell>
                      <div className="flex items-center text-sm">
                        <div>
                          <p className="font-semibold">{unit.name}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-4">
                        <Button
                          layout="link"
                          size="small"
                          aria-label="Delete"
                          onClick={() => handleDelete(unit._id)}
                        >
                          Delete
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan="2">
                    <div className="text-center py-4">
                      No units found. Add one to get started.
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          {units.length > 0 && (
            <TableFooter>
              <Pagination
                totalResults={units.length}
                resultsPerPage={resultsPerPage}
                onChange={onPageChange}
                label="Units navigation"
              />
            </TableFooter>
          )}
        </TableContainer>
      )}

      {/* Add Unit Modal */}
      <Modal isOpen={isModalOpen} onClose={closeModal}>
        <ModalHeader>Add New Unit</ModalHeader>
        <ModalBody>
          <Label>
            <span>Unit Name*</span>
            <Input
              className="mt-1"
              placeholder="Enter unit name"
              value={newUnitName}
              onChange={(e) => setNewUnitName(e.target.value)}
              required
            />
          </Label>
        </ModalBody>
        <ModalFooter>
          <div className="hidden sm:block">
            <Button layout="outline" onClick={closeModal}>
              Cancel
            </Button>
          </div>
          <div className="hidden sm:block">
            <Button onClick={handleSubmit} disabled={isSaving}>
              {isSaving ? "Saving..." : "Save"}
            </Button>
          </div>
          <div className="block w-full sm:hidden">
            <Button block size="large" layout="outline" onClick={closeModal}>
              Cancel
            </Button>
          </div>
          <div className="block w-full sm:hidden">
            <Button
              block
              size="large"
              onClick={handleSubmit}
              disabled={isSaving}
            >
              {isSaving ? "Saving..." : "Save"}
            </Button>
          </div>
        </ModalFooter>
      </Modal>
    </>
  );
}

export default Units;
