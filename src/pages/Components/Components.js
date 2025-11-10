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
  Badge,
} from '@windmill/react-ui';
import { useHistory } from 'react-router-dom';
import { get, _delete } from '../../api/axios';

function Components() {
  const history = useHistory();
  const [page, setPage] = useState(1);
  const [components, setComponents] = useState([]);
  const [displayData, setDisplayData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const resultsPerPage = 10;

  useEffect(() => {
    fetchComponents();
  }, []);

  useEffect(() => {
    setDisplayData(
      components.slice((page - 1) * resultsPerPage, page * resultsPerPage)
    );
  }, [page, components]);

  const fetchComponents = async () => {
    try {
      setIsLoading(true);
      const response = await get('/components');
      if (response.success) {
        setComponents(response.data);
      }
    } catch (error) {
      console.error('Error fetching components:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this component?')) {
      try {        const response = await _delete(`/components/${id}`);
        if (response.success) {
          setComponents((prev) => prev.filter((item) => item._id !== id));
        }
      } catch (error) {
        console.error('Error deleting component:', error);
      }
    }
  };

  const onPageChange = (p) => {
    setPage(p);
  };

  return (
    <>
      <div className="flex justify-between mb-6">
        <PageTitle>Components</PageTitle>
        <div >
        <button onClick={() => history.push('/app/components/create')} className=' mt-6 px-2 py-2 rounded-lg bg-black text-white'>
          + Create New Component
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
                <TableCell>Categories</TableCell>
                <TableCell>Actions</TableCell>
              </tr>
            </TableHeader>
            <TableBody>
              {displayData.length > 0 ? (
                displayData.map((component) => (
                  <TableRow key={component._id}>
                    <TableCell>
                      <div className="flex items-center text-sm">
                        <div>
                          <p className="font-semibold">{component.name}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {component.categories && component.categories.map((cat, idx) => (
                          <Badge key={idx} type="neutral">
                            {cat.category?.name || 'Unknown'} ({cat.quantity})
                          </Badge>
                        ))}
                        {(!component.categories || component.categories.length === 0) && (
                          <span className="text-sm text-gray-500">No categories</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-4">
                        <Button layout="link" size="small" aria-label="Edit" onClick={() => history.push(`/app/components/edit/${component._id}`)}>
                          Edit
                        </Button>
                        <Button layout="link" size="small" aria-label="Delete" onClick={() => handleDelete(component._id)}>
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
                      No components found. Create one to get started.
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          {components.length > 0 && (
            <TableFooter>
              <Pagination
                totalResults={components.length}
                resultsPerPage={resultsPerPage}
                onChange={onPageChange}
                label="Components navigation"
              />
            </TableFooter>
          )}
        </TableContainer>
      )}
    </>
  );
}

export default Components;