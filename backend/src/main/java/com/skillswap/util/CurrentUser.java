package com.skillswap.util;

import com.skillswap.exception.ApiException;
import com.skillswap.security.UserPrincipal;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

/** Access to the logged-in user's id from the SecurityContext. */
public final class CurrentUser {
    private CurrentUser() {}

    public static Long id() {
        Authentication a = SecurityContextHolder.getContext().getAuthentication();
        if (a == null || !(a.getPrincipal() instanceof UserPrincipal p)) throw ApiException.unauthorized("Authentication required");
        return p.getId();
    }
}
