import numpy as np

def get_dispersion_coefficients(x_m, stability_class):
    """
    Calculate sigma_y and sigma_z in meters for a given downwind distance in meters
    using Pasquill-Gifford empirical parameters.
    """
    x_km = max(0.01, x_m / 1000.0) # Avoid division by zero
    
    # Coefficients based on stability classes A-F
    params = {
        'A': {'ay': 213.0, 'by': 0.894, 'az': 440.8, 'bz': 1.941},
        'B': {'ay': 156.0, 'by': 0.894, 'az': 106.6, 'bz': 1.149},
        'C': {'ay': 104.0, 'by': 0.894, 'az': 61.0,  'bz': 0.911},
        'D': {'ay': 68.0,  'by': 0.894, 'az': 33.2,  'bz': 0.725},
        'E': {'ay': 50.5,  'by': 0.894, 'az': 22.8,  'bz': 0.678},
        'F': {'ay': 34.0,  'by': 0.894, 'az': 14.35, 'bz': 0.740}
    }
    
    p = params.get(stability_class.upper(), params['D'])
    
    sigma_y = p['ay'] * (x_km ** p['by'])
    sigma_z = p['az'] * (x_km ** p['bz'])
    
    return sigma_y, sigma_z

def calculate_plume_contour(source_lat, source_lng, Q, H, u, wind_dir_from, stability_class, threshold):
    """
    Calculate the boundary polygon coordinates for a given concentration threshold.
    """
    # Wind bearing: wind blows FROM wind_dir_from, so it goes TOWARDS (wind_dir_from + 180)
    wind_dir_to_rad = np.radians((wind_dir_from + 180) % 360)
    
    # Coordinate conversion constants
    meters_per_degree_lat = 111120.0
    meters_per_degree_lng = 111120.0 * np.cos(np.radians(source_lat))
    
    right_points = []
    left_points = []
    
    # Sample downwind distances from 20m to 4000m
    distances = np.linspace(20, 4000, 40)
    
    for x in distances:
        sigma_y, sigma_z = get_dispersion_coefficients(x, stability_class)
        
        # Centerline concentration (y = 0, z = 0)
        # C0 = (Q / (pi * u * sigma_y * sigma_z)) * exp(-H^2 / (2 * sigma_z^2))
        try:
            exponent = -(H ** 2) / (2 * (sigma_z ** 2))
            c0 = (Q / (np.pi * u * sigma_y * sigma_z)) * np.exp(exponent)
        except ZeroDivisionError:
            continue
            
        if c0 > threshold:
            # Calculate plume half-width at distance x:
            # y_max = sigma_y * sqrt(2 * ln(c0 / threshold))
            y_max = sigma_y * np.sqrt(2 * np.log(c0 / threshold))
            
            # Rotate downwind x and crosswind y coordinates based on wind bearing to
            # Downwind vector: (sin(dir), cos(dir))
            # Crosswind vector: (cos(dir), -sin(dir))
            # Offset East = x * sin(dir) + y * cos(dir)
            # Offset North = x * cos(dir) - y * sin(dir)
            
            # Right side (+y_max)
            de_r = x * np.sin(wind_dir_to_rad) + y_max * np.cos(wind_dir_to_rad)
            dn_r = x * np.cos(wind_dir_to_rad) - y_max * np.sin(wind_dir_to_rad)
            lat_r = source_lat + (dn_r / meters_per_degree_lat)
            lng_r = source_lng + (de_r / meters_per_degree_lng)
            right_points.append([lat_r, lng_r])
            
            # Left side (-y_max)
            de_l = x * np.sin(wind_dir_to_rad) - y_max * np.cos(wind_dir_to_rad)
            dn_l = x * np.cos(wind_dir_to_rad) + y_max * np.sin(wind_dir_to_rad)
            lat_l = source_lat + (dn_l / meters_per_degree_lat)
            lng_l = source_lng + (de_l / meters_per_degree_lng)
            left_points.append([lat_l, lng_l])
            
    if not right_points:
        return []
        
    # Combine into a single closed loop polygon:
    # Starts at source, follows right side downwind, goes to left side, returns to source.
    polygon = [[source_lat, source_lng]] + right_points + list(reversed(left_points)) + [[source_lat, source_lng]]
    return polygon

def get_all_plumes(source_lat, source_lng, Q, H, u, wind_dir, stability_class):
    """
    Returns contours for Core, Mid, and Outer plume boundaries.
    """
    # Thresholds selected for visually distinct rings representing different safety contours
    core_plume = calculate_plume_contour(source_lat, source_lng, Q, H, u, wind_dir, stability_class, threshold=5.0)
    mid_plume = calculate_plume_contour(source_lat, source_lng, Q, H, u, wind_dir, stability_class, threshold=1.5)
    outer_plume = calculate_plume_contour(source_lat, source_lng, Q, H, u, wind_dir, stability_class, threshold=0.3)
    
    return {
        "core": core_plume,
        "mid": mid_plume,
        "outer": outer_plume
    }
