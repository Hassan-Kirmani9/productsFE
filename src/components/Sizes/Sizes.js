import React, { useState, useEffect } from 'react';
import PageTitle from '../../components/Typography/PageTitle';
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
  Label
} from '@windmill/react-ui';
import { get, post, _delete } from '../../api/axios';

function Sizes() {
  const [sizes, setSizes] = useState([]);
  const [displayData, setDisplayData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newSizeName, setNewSizeName] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const resultsPerPage = 10;

  useEffect(() => {
    fetchSizes();
  }, []);

  useEffect(() => {
    setDisplayData(
      sizes.slice((page - 1) * resultsPerPage, page * resultsPerPage)
    );
  }, [page, sizes]);

  const fetchSizes = async () => {
    try {
      setIsLoading(true);
      const response = await get('/sizes');
      if (response.success) {
        setSizes(response.data);
      }
    } catch (error) {
      console.error('Error fetching sizes:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this size?')) {
      try {
        const response = await _delete(`/sizes/${id}`)
        if (response.success) {
          setSizes((prev) => prev.filter((item) => item._id !== id));
        }
      } catch (error) {
        console.error('Error deleting size:', error);
      }
    }
  };

  const onPageChange = (p) => {
    setPage(p);
  };

  const openModal = () => {
    setNewSizeName('');
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const handleSubmit = async () => {
    if (!newSizeName.trim()) {
      alert('Size name is required');
      return;
    }

    try {
      setIsSaving(true);
      const response = await post('/sizes', { name: newSizeName });
      if (response.success) {
        setSizes([...sizes, response.data]);
        closeModal();
      }
    } catch (error) {
      console.error('Error creating size:', error);
      alert('Failed to create size. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <div className="flex justify-between mb-6">
        <PageTitle>Sizes</PageTitle>
        
      <div>
          <button
           onClick={openModal}
            className="mt-6 bg-black text-white rounded-lg px-2 py-2"
          >
            + Add Size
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
                displayData.map((size) => (
                  <TableRow key={size._id}>
                    <TableCell>
                      <div className="flex items-center text-sm">
                        <div>
                          <p className="font-semibold">{size.name}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-4">
                        <Button layout="link" size="small" aria-label="Delete" onClick={() => handleDelete(size._id)}>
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
                      No sizes found. Add one to get started.
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          {sizes.length > 0 && (
            <TableFooter>
              <Pagination
                totalResults={sizes.length}
                resultsPerPage={resultsPerPage}
                onChange={onPageChange}
                label="Sizes navigation"
              />
            </TableFooter>
          )}
        </TableContainer>
      )}

      {/* Add Size Modal */}
      <Modal isOpen={isModalOpen} onClose={closeModal}>
        <ModalHeader>Add New Size</ModalHeader>
        <ModalBody>
          <Label>
            <span>Size Name*</span>
            <Input 
              className="mt-1" 
              placeholder="Enter size name" 
              value={newSizeName}
              onChange={(e) => setNewSizeName(e.target.value)}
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
              {isSaving ? 'Saving...' : 'Save'}
            </Button>
          </div>
          <div className="block w-full sm:hidden">
            <Button block size="large" layout="outline" onClick={closeModal}>
              Cancel
            </Button>
          </div>
          <div className="block w-full sm:hidden">
            <Button block size="large" onClick={handleSubmit} disabled={isSaving}>
              {isSaving ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </ModalFooter>
      </Modal>
    </>
  );
}

export default Sizes;