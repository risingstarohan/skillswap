package com.skillswap.util;

import jakarta.servlet.http.HttpServletResponse;

import java.util.List;

/** Optional in-memory paging: when page/size given, slices the list and sets X-Total-Count. */
public final class PageUtil {
    private PageUtil() {}

    public static <T> List<T> apply(List<T> all, Integer page, Integer size, HttpServletResponse response) {
        if (page == null && size == null) return all;
        int s = size == null || size < 1 ? 20 : Math.min(size, 200);
        int p = page == null || page < 0 ? 0 : page;
        response.setHeader("X-Total-Count", String.valueOf(all.size()));
        int from = (int) Math.min((long) p * s, all.size());
        int to = Math.min(from + s, all.size());
        return all.subList(from, to);
    }
}
