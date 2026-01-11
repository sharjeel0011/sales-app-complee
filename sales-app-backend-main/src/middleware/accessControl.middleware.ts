// src/middleware/accessControl.middleware.ts

import type { Request, Response, NextFunction } from 'express';
import Distributor from '../models/Distributor.model.ts';
import Route from '../models/Route.model';

// Access scope interface
interface AccessScope {
  cities?: string[];
  distributorIds?: string[];
  routeIds?: string[];
}

// Extend Request type
declare global {
  namespace Express {
    interface Request {
      accessScope?: AccessScope;
    }
  }
}

/**
 * 🔐 SET ACCESS SCOPE - Based on user role and assignments
 */
export const setAccessScope = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = req.user;

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    // Initialize access scope
    req.accessScope = {};

    switch (user.role) {
      case 'super_admin':
        // Super Admin - Full access
        req.accessScope = {
          cities: ['all'],
          distributorIds: ['all'],
          routeIds: ['all']
        };
        break;

      case 'company_admin':
        // Company Admin - Full company access
        req.accessScope = {
          cities: ['all'],
          distributorIds: ['all'],
          routeIds: ['all']
        };
        break;

      case 'city_coordinator':
        // City Coordinator - City level access
        if (user.assignedCity) {
          const distributorIds = await getDistributorIdsByCity(
            user.companyId,
            user.assignedCity
          );
          const routeIds = await getRouteIdsByDistributors(distributorIds);

          req.accessScope = {
            cities: [user.assignedCity],
            distributorIds,
            routeIds
          };
        }
        break;

      case 'manager':
        // Manager - Assigned distributors
        if (user.assignedDistributorIds && user.assignedDistributorIds.length > 0) {
          const distributorIds = user.assignedDistributorIds.map((id: any) => 
            typeof id === 'string' ? id : id.toString()
          );
          const routeIds = await getRouteIdsByDistributors(distributorIds);
          const cities = await getCitiesByDistributors(distributorIds);

          req.accessScope = {
            cities,
            distributorIds,
            routeIds
          };
        }
        break;

      case 'kpo':
        // KPO - Single distributor
        if (user.assignedDistributorIds && user.assignedDistributorIds.length > 0) {
          const distributorIds = user.assignedDistributorIds.map((id: any) => 
            typeof id === 'string' ? id : id.toString()
          );
          const routeIds = await getRouteIdsByDistributors(distributorIds);
          const cities = await getCitiesByDistributors(distributorIds);

          req.accessScope = {
            cities,
            distributorIds,
            routeIds
          };
        }
        break;

      case 'route_supervisor':
      case 'tse':
        // Booker/Route Supervisor - Assigned routes
        if (user.assignedRouteIds && user.assignedRouteIds.length > 0) {
          const routeIds = user.assignedRouteIds.map((id: any) => 
            typeof id === 'string' ? id : id.toString()
          );
          const distributorIds = await getDistributorIdsByRoutes(routeIds);
          const cities = await getCitiesByDistributors(distributorIds);

          req.accessScope = {
            cities,
            distributorIds,
            routeIds
          };
        }
        break;

      default:
        return res.status(403).json({
          success: false,
          message: 'Invalid role'
        });
    }

    next();
  } catch (error) {
    console.error('Access scope error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error in access control'
    });
  }
};

/**
 * 🎯 CHECK PERMISSION - Verify user has specific permission
 */
export const checkPermission = (permission: string) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = req.user;

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    // Super Admin and Company Admin have all permissions
    if (user.role === 'super_admin' || user.role === 'company_admin') {
      return next();
    }

    // Check if user has the specific permission
    if (!user.permissions || !user.permissions[permission]) {
      return res.status(403).json({
        success: false,
        message: `Permission denied. Required: ${permission}`
      });
    }

    next();
  };
};

/**
 * 🔍 FILTER BY ACCESS - Generate query filters based on access scope
 */
export const filterByAccess = (req: Request, modelType: string) => {
  const accessScope = req.accessScope;
  const filter: any = {};

  if (!accessScope) return filter;

  // If user has 'all' access, no filters needed
  if (
    accessScope.cities?.includes('all') ||
    accessScope.distributorIds?.includes('all') ||
    accessScope.routeIds?.includes('all')
  ) {
    return filter;
  }

  switch (modelType) {
    case 'distributor':
      if (accessScope.distributorIds && accessScope.distributorIds.length > 0) {
        filter._id = { $in: accessScope.distributorIds };
      }
      if (accessScope.cities && accessScope.cities.length > 0) {
        filter.city = { $in: accessScope.cities };
      }
      break;

    case 'route':
      if (accessScope.routeIds && accessScope.routeIds.length > 0) {
        filter._id = { $in: accessScope.routeIds };
      }
      if (accessScope.distributorIds && accessScope.distributorIds.length > 0) {
        filter.distributorId = { $in: accessScope.distributorIds };
      }
      break;

    case 'shop':
      if (accessScope.routeIds && accessScope.routeIds.length > 0) {
        filter.routeId = { $in: accessScope.routeIds };
      }
      break;

    case 'order':
      if (accessScope.routeIds && accessScope.routeIds.length > 0) {
        filter.routeId = { $in: accessScope.routeIds };
      }
      break;

    case 'attendance':
      if (accessScope.routeIds && accessScope.routeIds.length > 0) {
        filter.routeId = { $in: accessScope.routeIds };
      }
      break;
  }

  return filter;
};

// 🔧 HELPER FUNCTIONS

async function getDistributorIdsByCity(
  companyId: string,
  city: string
): Promise<string[]> {
  try {
    const distributors = await Distributor.find({ 
      companyId, 
      city,
      status: 'active'
    }).select('_id');
    
    return distributors.map(d => d._id.toString());
  } catch (error) {
    console.error('Error getting distributors by city:', error);
    return [];
  }
}

async function getRouteIdsByDistributors(
  distributorIds: string[]
): Promise<string[]> {
  try {
    const routes = await Route.find({
      distributorId: { $in: distributorIds },
      status: 'active'
    }).select('_id');
    
    return routes.map(r => r._id.toString());
  } catch (error) {
    console.error('Error getting routes by distributors:', error);
    return [];
  }
}

async function getCitiesByDistributors(
  distributorIds: string[]
): Promise<string[]> {
  try {
    const distributors = await Distributor.find({
      _id: { $in: distributorIds }
    }).select('city');
    
    const cities = [...new Set(distributors.map(d => d.city))];
    return cities;
  } catch (error) {
    console.error('Error getting cities by distributors:', error);
    return [];
  }
}

async function getDistributorIdsByRoutes(
  routeIds: string[]
): Promise<string[]> {
  try {
    const routes = await Route.find({
      _id: { $in: routeIds }
    }).select('distributorId');
    
    const distributorIds = [...new Set(routes.map(r => r._id.toString()))];
    return distributorIds;
  } catch (error) {
    console.error('Error getting distributors by routes:', error);
    return [];
  }
}